-- Topluluk soru puanları: mevcut içerik ve hesapları değiştirmeden eklemeli geçiş.
-- Her üye için 60 başlangıç puanı. Ödül ilk yayınlanan, başka üyeye ait çözüme gider.
begin;
alter table community_private.questions add column if not exists reward_points smallint not null default 0 check(reward_points in (0,5,10,15,20,30,50));
alter table community_private.questions add column if not exists rewarded_solution_id uuid;
alter table community_private.questions add column if not exists rewarded_at timestamptz;
alter table community_private.questions add column if not exists reward_refunded_at timestamptz;
do $$ begin
  if not exists(select 1 from pg_constraint where conname='community_reward_solution_fk' and conrelid='community_private.questions'::regclass) then
    alter table community_private.questions add constraint community_reward_solution_fk foreign key(id,rewarded_solution_id) references community_private.solutions(question_id,id);
  end if;
end $$;
create index if not exists community_reward_solution_idx on community_private.questions(rewarded_solution_id) where rewarded_solution_id is not null;
create index if not exists community_reward_date_idx on community_private.questions(rewarded_at) where rewarded_solution_id is not null;
create table if not exists community_private.point_wallets (
  account_id uuid primary key references community_private.members(account_id),
  balance bigint not null default 60 check(balance>=0)
);
alter table community_private.point_wallets enable row level security;
revoke all on community_private.point_wallets from public,anon,authenticated;

create or replace function community_private.change_point_balance(p_actor uuid,p_delta integer)
returns void language plpgsql security definer set search_path='' as $$
begin
  insert into community_private.point_wallets(account_id) values(p_actor) on conflict do nothing;
  update community_private.point_wallets set balance=balance+p_delta where account_id=p_actor and balance+p_delta>=0;
  if not found then raise exception 'Bu ödül için yeterli soru puanın yok.' using errcode='22023'; end if;
end $$;

create or replace function community_private.reserve_question_reward()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.reward_points>0 then perform community_private.change_point_balance(new.author_id,-new.reward_points); end if;
  return new;
end $$;
drop trigger if exists community_reserve_reward on community_private.questions;
create trigger community_reserve_reward before insert on community_private.questions for each row execute function community_private.reserve_question_reward();

create or replace function community_private.refund_question_reward()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.visibility in ('withdrawn','rejected') and old.reward_points>0 and old.rewarded_solution_id is null and old.reward_refunded_at is null then
    perform community_private.change_point_balance(old.author_id,old.reward_points);
    new.reward_refunded_at:=now();
  end if;
  return new;
end $$;
drop trigger if exists community_refund_reward on community_private.questions;
create trigger community_refund_reward before update of visibility on community_private.questions for each row execute function community_private.refund_question_reward();

create or replace function community_private.award_question_reward()
returns trigger language plpgsql security definer set search_path='' as $$
declare points integer;
begin
  if new.visibility='published' and community_private.social_active(new.author_id) then
    update community_private.questions set rewarded_solution_id=new.id,rewarded_at=now()
      where id=new.question_id and visibility='published' and author_id<>new.author_id and reward_points>0
        and rewarded_solution_id is null and reward_refunded_at is null returning reward_points into points;
    if found then perform community_private.change_point_balance(new.author_id,points); end if;
  end if;
  return new;
end $$;
drop trigger if exists community_award_reward on community_private.solutions;
create trigger community_award_reward after insert or update of visibility on community_private.solutions for each row execute function community_private.award_question_reward();

-- Başkasının anonim, gizli veya engellenen katkısından profil puanı üretilmez.
create or replace function community_private.point_total(p_member uuid,p_viewer uuid)
returns bigint language sql stable security definer set search_path='' as $$
  select coalesce(sum(q.reward_points),0) from community_private.questions q join community_private.solutions s on s.id=q.rewarded_solution_id
  where s.author_id=p_member and (p_member=p_viewer or (not s.anonymous and s.visibility='published' and q.visibility='published' and community_private.visible_question(q.id,p_viewer)));
$$;
create or replace function community_private.visible_point_total(p_member uuid,p_viewer uuid)
returns bigint language sql stable security definer set search_path='' as $$
  select case when p_member=p_viewer or (coalesce((select enabled from community_private.social_control where singleton),false) and community_private.social_active(p_member) and not community_private.blocked(p_viewer,p_member) and exists(
    select 1 from community_private.social_profiles p where p.account_id=p_member and (p.achievement_visibility='community' or (p.achievement_visibility='friends' and community_private.social_relationship(p_viewer,p_member)='friend'))
  )) then community_private.point_total(p_member,p_viewer) else null end;
$$;


create or replace function community_private.write(p_action text,p_request uuid,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_actor uuid := community_private.assert_member(true); v_member community_private.members%rowtype; v_receipt community_private.action_receipts%rowtype;
  v_question community_private.questions%rowtype; v_solution community_private.solutions%rowtype; v_id uuid; v_result jsonb; v_target uuid; v_enabled boolean; v_reward smallint;
begin
  if p_request is null or p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>16000 then raise exception 'Geçersiz istek.' using errcode='22023'; end if;
  -- Anonim içerikten engelleme, arkadaşlık ve mesaj ile aynı üye çiftini kilitler.
  if p_action='block' then
    select coalesce(s.author_id,q.author_id) into v_target from community_private.questions q
      left join community_private.solutions s on s.question_id=q.id and s.id=(p_payload->>'solutionId')::uuid
      where q.id=(p_payload->>'questionId')::uuid;
    perform 1 from community_private.members where account_id in (v_actor,v_target) order by account_id for update;
  end if;
  select * into v_member from community_private.members where account_id=v_actor for update;
  if v_member.admission<>'active' then raise exception 'Topluluk erişimi yok.' using errcode='42501'; end if;
  select * into v_receipt from community_private.action_receipts where actor_id=v_actor and request_id=p_request;
  if found then
    if v_receipt.action<>p_action or v_receipt.payload<>p_payload then raise exception 'İstek kimliği çakıştı.' using errcode='22023'; end if;
    return v_receipt.result;
  end if;
  if p_action='create_question' then
    v_reward:=coalesce((p_payload->>'reward')::smallint,10);
    if v_reward not in (5,10,15,20,30,50) then raise exception 'Geçersiz çözüm ödülü.' using errcode='22023'; end if;
    if (select count(*) from community_private.questions where author_id=v_actor and created_at>now()-interval '24 hours')>=3 then raise exception 'Günlük soru sınırı doldu.' using errcode='22023'; end if;
    insert into community_private.questions(author_id,topic_id,grade,anonymous,body,caption,difficulty,expects_media,reward_points)
    values(v_actor,p_payload->>'topicId',v_member.grade,coalesce((p_payload->>'anonymous')::boolean,true),btrim(p_payload->>'question'),coalesce(p_payload->>'caption',''),coalesce(p_payload->>'difficulty','Belirtilmemiş'),coalesce((p_payload->>'hasMedia')::boolean,false),v_reward) returning id into v_id;
    v_result := jsonb_build_object('id',v_id,'status','pending');
  else
    select * into v_question from community_private.questions where id=(p_payload->>'questionId')::uuid for update;
    if not found or not community_private.visible_question(v_question.id,v_actor) then raise exception 'Soru bulunamadı.' using errcode='42501'; end if;
    if p_payload ? 'solutionId' then
      select * into v_solution from community_private.solutions where id=(p_payload->>'solutionId')::uuid and question_id=v_question.id for update;
      if not found or (v_solution.visibility<>'published' and not (p_action='withdraw_solution' and v_solution.author_id=v_actor)) or community_private.blocked(v_actor,v_solution.author_id) or not exists(select 1 from community_private.members where account_id=v_solution.author_id and admission='active') then raise exception 'Çözüm bulunamadı.' using errcode='42501'; end if;
    end if;
    if p_action='withdraw' and v_question.author_id=v_actor then
      update community_private.questions set visibility='withdrawn' where id=v_question.id;
      delete from community_private.accepted_solutions where question_id=v_question.id;
    elsif p_action='withdraw_solution' and v_solution.author_id=v_actor then
      update community_private.solutions set visibility='withdrawn',verified=false where id=v_solution.id;
      delete from community_private.accepted_solutions where solution_id=v_solution.id;
    elsif v_question.visibility<>'published' then raise exception 'Soru yayında değil.' using errcode='42501';
    elsif p_action='create_solution' then
      if (select count(*) from community_private.solutions where author_id=v_actor and created_at>now()-interval '24 hours')>=5 then raise exception 'Günlük çözüm sınırı doldu.' using errcode='22023'; end if;
      insert into community_private.solutions(question_id,author_id,anonymous,body,expects_media) values(v_question.id,v_actor,coalesce((p_payload->>'anonymous')::boolean,true),btrim(p_payload->>'text'),coalesce((p_payload->>'hasMedia')::boolean,false)) returning id into v_id;
      v_result := jsonb_build_object('id',v_id,'status','pending');
    elsif p_action='like' then
      if v_question.author_id=v_actor then raise exception 'Kendi soruna oy veremezsin.' using errcode='42501'; end if;
      v_enabled := (p_payload->>'enabled')::boolean;
      if v_enabled is null then raise exception 'Oy durumu gerekli.' using errcode='22023'; end if;
      if v_enabled then insert into community_private.question_reactions(question_id,actor_id) values(v_question.id,v_actor) on conflict do nothing;
      else delete from community_private.question_reactions where question_id=v_question.id and actor_id=v_actor; end if;
    elsif p_action='save' then
      v_enabled := (p_payload->>'enabled')::boolean;
      if v_enabled is null then raise exception 'Kayıt durumu gerekli.' using errcode='22023'; end if;
      if v_enabled then insert into community_private.saved_questions(question_id,owner_id) values(v_question.id,v_actor) on conflict do nothing;
      else delete from community_private.saved_questions where question_id=v_question.id and owner_id=v_actor; end if;
    elsif p_action='vote' and v_solution.id is not null then
      if v_solution.author_id=v_actor then raise exception 'Kendi çözümüne oy veremezsin.' using errcode='42501'; end if;
      v_enabled := (p_payload->>'enabled')::boolean;
      if v_enabled is null then raise exception 'Oy durumu gerekli.' using errcode='22023'; end if;
      if v_enabled then
        if (select count(*) from community_private.action_receipts where actor_id=v_actor and action='vote' and payload->>'enabled'='true' and created_at>now()-interval '24 hours')>=20 then raise exception 'Günlük oy sınırı doldu.' using errcode='22023'; end if;
        insert into community_private.solution_votes(solution_id,actor_id) values(v_solution.id,v_actor) on conflict do nothing;
      else delete from community_private.solution_votes where solution_id=v_solution.id and actor_id=v_actor; end if;
    elsif p_action='accept' and v_solution.id is not null and v_question.author_id=v_actor and v_solution.author_id<>v_actor then
      insert into community_private.accepted_solutions(question_id,solution_id) values(v_question.id,v_solution.id) on conflict(question_id) do update set solution_id=excluded.solution_id;
    elsif p_action='unaccept' and v_question.author_id=v_actor then
      delete from community_private.accepted_solutions where question_id=v_question.id;
    elsif p_action='report' then
      insert into community_private.reports(reporter_id,question_id,solution_id,reason) values(v_actor,v_question.id,v_solution.id,p_payload->>'reason');
    elsif p_action='block' then
      v_target := coalesce(v_solution.author_id,v_question.author_id);
      if v_target=v_actor then raise exception 'Kendi hesabını engelleyemezsin.' using errcode='42501'; end if;
      insert into community_private.blocks(blocker_id,blocked_id) values(v_actor,v_target) on conflict do nothing;
    else raise exception 'Bu işlem kullanılamıyor.' using errcode='42501'; end if;
  end if;
  v_result := coalesce(v_result,jsonb_build_object('status','ok'));
  insert into community_private.action_receipts(actor_id,request_id,action,payload,result) values(v_actor,p_request,p_action,p_payload,v_result);
  return v_result;
end $$;

create or replace function community_private.get_question(p_id uuid,p_actor uuid,p_detail boolean default false)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_result jsonb; v_solutions jsonb;
begin
  if not community_private.visible_question(p_id,p_actor) then return null; end if;
  select jsonb_build_object(
    'id',q.id,'author',case when q.anonymous then 'Anonim öğrenci' else m.alias end,
    'anonymous',q.anonymous,'own',q.author_id=p_actor,'subject',t.subject,'topic',t.name,
    'topicId',t.id,'context',t.context,'grade',q.grade,'question',q.body,'caption',q.caption,
    'status',q.visibility,'publishedAt',q.published_at,'createdAt',q.created_at,
    'difficulty',q.difficulty,'reward',q.reward_points,'rewardAwarded',q.rewarded_solution_id is not null,'rewardRefunded',q.reward_refunded_at is not null,
    'authorPoints',case when q.anonymous then null else community_private.visible_point_total(q.author_id,p_actor) end,'hasMedia',q.media_ready,'expectsMedia',q.expects_media,
    'solved',exists(select 1 from community_private.accepted_solutions a join community_private.solutions s on s.id=a.solution_id join community_private.members sm on sm.account_id=s.author_id where a.question_id=q.id and s.visibility='published' and sm.admission='active' and not community_private.blocked(p_actor,s.author_id)),
    'likes',(select count(*) from community_private.question_reactions r join community_private.members rm on rm.account_id=r.actor_id and rm.admission='active' where r.question_id=q.id and not community_private.blocked(p_actor,r.actor_id)),
    'liked',exists(select 1 from community_private.question_reactions r where r.question_id=q.id and r.actor_id=p_actor),
    'saved',exists(select 1 from community_private.saved_questions r where r.question_id=q.id and r.owner_id=p_actor),
    'solutionCount',(select count(*) from community_private.solutions s join community_private.members sm on sm.account_id=s.author_id and sm.admission='active' where s.question_id=q.id and s.visibility='published' and not community_private.blocked(p_actor,s.author_id)))
  into v_result from community_private.questions q join community_private.members m on m.account_id=q.author_id join community_private.topics t on t.id=q.topic_id where q.id=p_id;
  if p_detail then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',s.id,'author',case when s.anonymous then 'Anonim öğrenci' else m.alias end,
      'anonymous',s.anonymous,'own',s.author_id=p_actor,'text',s.body,'status',s.visibility,'verified',s.verified,'createdAt',s.created_at,
      'hasMedia',s.media_ready,'expectsMedia',s.expects_media,
      'rewardEarned',case when exists(select 1 from community_private.questions rq where rq.rewarded_solution_id=s.id) then (select rq.reward_points from community_private.questions rq where rq.rewarded_solution_id=s.id) else 0 end,
      'authorPoints',case when s.anonymous then null else community_private.visible_point_total(s.author_id,p_actor) end,
      'best',exists(select 1 from community_private.accepted_solutions a where a.question_id=s.question_id and a.solution_id=s.id),
      'votes',(select count(*) from community_private.solution_votes v join community_private.members vm on vm.account_id=v.actor_id and vm.admission='active' where v.solution_id=s.id and not community_private.blocked(p_actor,v.actor_id)),
      'voted',exists(select 1 from community_private.solution_votes v where v.solution_id=s.id and v.actor_id=p_actor)
    ) order by s.created_at,s.id),'[]'::jsonb) into v_solutions
    from community_private.solutions s join community_private.members m on m.account_id=s.author_id
    where s.question_id=p_id and (s.author_id=p_actor or (s.visibility='published' and m.admission='active' and not community_private.blocked(p_actor,s.author_id)));
    v_result := v_result || jsonb_build_object('solutions',v_solutions);
  end if;
  return v_result;
end $$;

create or replace function community_private.feed(p_subject text,p_topic text,p_grade smallint,p_difficulty text,p_sort text,p_search text,p_before timestamptz,p_before_id uuid,p_limit integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false); result jsonb;
begin
  if p_limit not between 1 and 30 or p_sort not in ('newest','unsolved','unanswered','solved','popular','friends') or (p_before is null)<>(p_before_id is null) or char_length(coalesce(p_search,''))>80
     or (p_sort='popular' and p_before is not null) then raise exception 'Geçersiz filtre.' using errcode='22023'; end if;
  select coalesce(jsonb_agg(community_private.get_question(r.id,actor,false) order by r.score desc,r.sort_at desc,r.id desc),'[]') into result from (
    select q.id,q.published_at sort_at,
      case when p_sort='popular' then (select count(*) from community_private.question_reactions v join community_private.members m on m.account_id=v.actor_id
        where v.question_id=q.id and v.created_at>now()-interval '7 days' and m.admission='active' and not community_private.blocked(actor,v.actor_id)) else 0 end score
    from community_private.questions q join community_private.topics t on t.id=q.topic_id
    where q.visibility='published' and community_private.visible_question(q.id,actor)
      and (p_subject is null or t.subject=p_subject) and (p_topic is null or t.id=p_topic)
      and (p_grade is null or q.grade=p_grade) and (p_difficulty is null or q.difficulty=p_difficulty)
      and (p_sort<>'unsolved' or not exists(select 1 from community_private.accepted_solutions a join community_private.solutions s on s.id=a.solution_id
        where a.question_id=q.id and s.visibility='published' and not community_private.blocked(actor,s.author_id) and community_private.social_active(s.author_id)))
      and (p_sort<>'unanswered' or not exists(select 1 from community_private.solutions s where s.question_id=q.id and s.visibility='published' and community_private.social_active(s.author_id) and not community_private.blocked(actor,s.author_id)))
      and (p_sort<>'solved' or exists(select 1 from community_private.accepted_solutions a join community_private.solutions s on s.id=a.solution_id where a.question_id=q.id and s.visibility='published' and community_private.social_active(s.author_id) and not community_private.blocked(actor,s.author_id)))
      and (p_sort<>'friends' or (not q.anonymous and coalesce((select enabled from community_private.social_control where singleton),false) and community_private.social_relationship(actor,q.author_id)='friend'))
      and (p_sort<>'popular' or q.published_at>now()-interval '7 days')
      and (p_search is null or strpos(lower(q.body||' '||q.caption||' '||t.subject||' '||t.name),lower(btrim(p_search)))>0)
      and (p_before is null or (q.published_at,q.id)<(p_before,p_before_id))
    order by score desc,sort_at desc,q.id desc limit p_limit
  ) r;
  return result;
end $$;

create or replace function community_private.own_summary()
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false); result jsonb;
begin
  select jsonb_build_object('questions',(select count(*) from community_private.questions where author_id=actor and visibility='published'),
      'solutions',count(*),'helpful',coalesce(sum(votes),0),'best',count(*) filter(where accepted),
      'xp',coalesce(sum(3+votes*2+case when accepted then 15 else 0 end+case when verified then 20 else 0 end),0))
    into result from (select s.verified,exists(select 1 from community_private.accepted_solutions a where a.solution_id=s.id) accepted,
      (select count(*) from community_private.solution_votes v where v.solution_id=s.id and community_private.social_active(v.actor_id)) votes
      from community_private.solutions s join community_private.questions q on q.id=s.question_id
      where s.author_id=actor and s.visibility='published' and q.visibility='published' and community_private.visible_question(q.id,actor)) visible;
  return result || jsonb_build_object('pointBalance',coalesce((select balance from community_private.point_wallets where account_id=actor),60),'earnedPoints',community_private.point_total(actor,actor));
end $$;

create or replace function community_private.social_profile(p_actor uuid,p_peer uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_alias text; v_visibility text; v_relation text; v_stats jsonb;
begin
  if p_peer is null or p_peer=p_actor or community_private.blocked(p_actor,p_peer) or not community_private.social_active(p_peer) then return null; end if;
  select m.alias,coalesce(s.achievement_visibility,'private') into v_alias,v_visibility from community_private.members m left join community_private.social_profiles s on s.account_id=m.account_id where m.account_id=p_peer;
  v_relation:=community_private.social_relationship(p_actor,p_peer);
  if v_visibility='community' or (v_visibility='friends' and v_relation='friend') then
    -- Yalnızca takma adla yayınlanan katkılar. Anonim içeriğin aidiyeti ve akademik kayıtlar açıklanmaz.
    select jsonb_build_object('questions',(select count(*) from community_private.questions q where q.author_id=p_peer and not q.anonymous and q.visibility='published'),
      'solutions',count(*),'helpful',coalesce(sum(votes),0),'best',count(*) filter(where accepted),
      'xp',coalesce(sum(3+votes*2+case when accepted then 15 else 0 end+case when verified then 20 else 0 end),0)) into v_stats
    from (select s.verified,exists(select 1 from community_private.accepted_solutions a where a.solution_id=s.id) accepted,
      (select count(*) from community_private.solution_votes v where v.solution_id=s.id and community_private.social_active(v.actor_id)) votes
      from community_private.solutions s join community_private.questions q on q.id=s.question_id
      where s.author_id=p_peer and not s.anonymous and s.visibility='published' and q.visibility='published' and community_private.visible_question(q.id,p_actor)) visible;
    v_stats:=v_stats||jsonb_build_object('earnedPoints',community_private.point_total(p_peer,p_actor));
  end if;
  return jsonb_build_object('username',v_alias,'relationship',v_relation,'visibility',v_visibility,'stats',v_stats);
end $$;

create or replace function community_private.own_solutions()
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false);
begin
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc),'[]') from (
    select s.id,s.question_id,s.body text,s.visibility status,s.expects_media,s.media_ready,s.created_at,
      case when community_private.visible_question(q.id,actor) then q.body else null end as question,
      community_private.get_question(q.id,actor,false) as post,
      (select count(*) from community_private.solution_votes v where v.solution_id=s.id and community_private.social_active(v.actor_id) and not community_private.blocked(actor,v.actor_id)) as votes,
      exists(select 1 from community_private.accepted_solutions a where a.solution_id=s.id) as best,
      case when q.rewarded_solution_id=s.id then q.reward_points else 0 end as reward_earned
    from community_private.solutions s join community_private.questions q on q.id=s.question_id
    where s.author_id=actor order by s.created_at desc limit 200) r);
end $$;


-- Yalnız görünür topluluk başarımları ve kişinin kendi sırası döner.
create or replace function community_private.point_board(p_period text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false); cutoff timestamptz; result jsonb;
begin
  if p_period not in ('weekly','monthly') or p_period is null then raise exception 'Geçersiz dönem.' using errcode='22023'; end if;
  cutoff:=now()-case when p_period='weekly' then interval '7 days' else interval '30 days' end;
  with eligible as (
    select m.account_id,m.alias from community_private.members m left join community_private.social_profiles p on p.account_id=m.account_id
    where m.account_id=actor or (coalesce((select enabled from community_private.social_control where singleton),false) and p.discoverable and p.achievement_visibility='community' and community_private.social_active(m.account_id) and not community_private.blocked(actor,m.account_id))
  ), scores as (
    select e.account_id,e.alias,coalesce(sum(q.reward_points),0) as total,
      coalesce(sum(q.reward_points) filter(where q.rewarded_at>=cutoff),0) as points
    from eligible e left join community_private.solutions s on s.author_id=e.account_id
    left join community_private.questions q on q.rewarded_solution_id=s.id and (e.account_id=actor or (not s.anonymous and s.visibility='published' and q.visibility='published' and community_private.visible_question(q.id,actor)))
    group by e.account_id,e.alias
  ), ranked as (
    select *,rank() over(order by points desc) as rank from scores where points>0
  ), rows as (
    select account_id,alias,points,total,rank from ranked order by rank,alias limit 100
  ) select jsonb_build_object('leaders',coalesce((select jsonb_agg(jsonb_build_object('username',alias,'own',account_id=actor,'points',points,'total',total,'rank',rank) order by rank,alias) from rows),'[]'),
    'own',(select jsonb_build_object('username',alias,'own',true,'points',points,'total',total,'rank',rank) from ranked where account_id=actor)) into result;
  return result;
end $$;

create or replace function community_private.member_history(p_alias text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_social(false); peer uuid; profile jsonb;
begin
  peer:=community_private.social_peer(actor,p_alias);
  profile:=community_private.social_profile(actor,peer);
  if profile is null or profile->'stats' is null or profile->'stats'='null'::jsonb then return null; end if;
  return jsonb_build_object('questions',coalesce((select jsonb_agg(community_private.get_question(q.id,actor,false) order by q.published_at desc,q.id desc) from (
    select id,published_at from community_private.questions where author_id=peer and not anonymous and visibility='published' and community_private.visible_question(id,actor) order by published_at desc,id desc limit 50) q),'[]'),
    'solutions',coalesce((select jsonb_agg(jsonb_build_object('post',community_private.get_question(r.question_id,actor,false),'solution',jsonb_build_object('id',r.id,'text',r.body,'status',r.visibility,'createdAt',r.created_at,'votes',(select count(*) from community_private.solution_votes v where v.solution_id=r.id and community_private.social_active(v.actor_id) and not community_private.blocked(actor,v.actor_id)), 'best',exists(select 1 from community_private.accepted_solutions a where a.solution_id=r.id),'rewardEarned',case when r.rewarded_solution_id=r.id then r.reward_points else 0 end)) order by r.created_at desc,r.id desc) from (
      select s.*,q.rewarded_solution_id,q.reward_points from community_private.solutions s join community_private.questions q on q.id=s.question_id where s.author_id=peer and not s.anonymous and s.visibility='published' and q.visibility='published' and community_private.visible_question(q.id,actor) order by s.created_at desc,s.id desc limit 100) r),'[]'));
end $$;
create or replace function public.community_point_board(p_period text default 'weekly') returns jsonb language sql security invoker set search_path='' as $$ select community_private.point_board(p_period) $$;
create or replace function public.community_member_history(p_alias text) returns jsonb language sql security invoker set search_path='' as $$ select community_private.member_history(p_alias) $$;
revoke all on function community_private.change_point_balance(uuid,integer),community_private.reserve_question_reward(),community_private.refund_question_reward(),community_private.award_question_reward(),community_private.point_total(uuid,uuid),community_private.visible_point_total(uuid,uuid),community_private.point_board(text),community_private.member_history(text),public.community_point_board(text),public.community_member_history(text) from public,anon,authenticated;
grant execute on function community_private.point_board(text),community_private.member_history(text),public.community_point_board(text),public.community_member_history(text) to authenticated;
commit;
