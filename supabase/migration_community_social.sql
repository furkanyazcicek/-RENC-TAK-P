-- Yerel aday. Topluluk temelinden sonra çalışır; sosyal bağlantılar varsayılan kapalıdır.
begin;
create unique index if not exists community_alias_case_unique on community_private.members(lower(alias));
alter table community_private.blocks add column if not exists profile_block boolean not null default false;
create table if not exists community_private.social_control (
  singleton boolean primary key default true check(singleton), enabled boolean not null default false
);
insert into community_private.social_control(singleton) values(true) on conflict do nothing;
create table if not exists community_private.social_profiles (
  account_id uuid primary key references community_private.members(account_id),
  discoverable boolean not null default false,
  achievement_visibility text not null default 'private' check(achievement_visibility in ('community','friends','private')),
  study_visibility text not null default 'private' check(study_visibility in ('community','friends','private')),
  compare_with_friends boolean not null default false
);
-- Yeni akademik özet için eski katkı görünürlüğünden ayrı izin gerekir.
alter table community_private.social_profiles add column if not exists study_visibility text not null default 'private' check(study_visibility in ('community','friends','private'));
alter table community_private.social_profiles add column if not exists compare_with_friends boolean not null default false;
create table if not exists community_private.friendships (
  member_low uuid not null references community_private.members(account_id),
  member_high uuid not null references community_private.members(account_id),
  requester uuid not null references community_private.members(account_id),
  requested_at timestamptz not null default now(), accepted_at timestamptz,
  primary key(member_low,member_high), check(member_low < member_high), check(requester in (member_low,member_high))
);
create table if not exists community_private.direct_messages (
  id uuid primary key default gen_random_uuid(), sender_id uuid not null references community_private.members(account_id),
  receiver_id uuid not null references community_private.members(account_id),
  content text not null check(char_length(btrim(content)) between 1 and 1000),
  created_at timestamptz not null default now(), read_at timestamptz, hidden_at timestamptz,
  check(sender_id <> receiver_id)
);
alter table community_private.direct_messages add column if not exists hidden_at timestamptz;
create index if not exists community_dm_sender on community_private.direct_messages(sender_id,receiver_id,created_at desc,id desc);
create index if not exists community_dm_receiver on community_private.direct_messages(receiver_id,sender_id,created_at desc,id desc);
create index if not exists community_friend_reverse on community_private.friendships(member_high,member_low);
create table if not exists community_private.message_reports (
  message_id uuid not null references community_private.direct_messages(id), reporter_id uuid not null references community_private.members(account_id),
  reason text not null check(reason in ('abuse','privacy','spam','safety')), created_at timestamptz not null default now(),
  primary key(message_id,reporter_id)
);
do $$ declare t text; begin
  foreach t in array array['social_control','social_profiles','friendships','direct_messages','message_reports'] loop
    execute format('alter table community_private.%I enable row level security',t);
    execute format('revoke all on community_private.%I from public,anon,authenticated',t);
  end loop;
end $$;

create or replace function community_private.assert_social(p_write boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid := community_private.assert_member(p_write);
begin
  if not exists(select 1 from community_private.social_control where singleton and enabled) then raise exception 'Sosyal bağlantılar kapalı.' using errcode='42501'; end if;
  return actor;
end $$;
create or replace function community_private.social_active(p_member uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from community_private.members m join public.profiles p on p.id=m.account_id where m.account_id=p_member and m.admission='active' and m.admitted_at is not null and p.role='student');
$$;
create or replace function community_private.social_relationship(p_actor uuid,p_peer uuid)
returns text language sql stable security definer set search_path='' as $$
  select coalesce((select case when f.accepted_at is not null then 'friend' when f.requester=p_actor then 'outgoing' else 'incoming' end
  from community_private.friendships f where f.member_low=least(p_actor,p_peer) and f.member_high=greatest(p_actor,p_peer)),'none');
$$;
create or replace function community_private.social_peer(p_actor uuid,p_alias text)
returns uuid language sql stable security definer set search_path='' as $$
  select m.account_id from community_private.members m
  left join community_private.social_profiles s on s.account_id=m.account_id
  where lower(m.alias)=lower(btrim(p_alias)) and m.account_id<>p_actor and community_private.social_active(m.account_id)
    and not community_private.blocked(p_actor,m.account_id)
    and (coalesce(s.discoverable,false) or community_private.social_relationship(p_actor,m.account_id)<>'none');
$$;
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
  end if;
  return jsonb_build_object('username',v_alias,'relationship',v_relation,'visibility',v_visibility,'stats',v_stats);
end $$;

-- Academic records are aggregated inside the private schema. General exam time follows
-- the same question-weighted, per-subject minute rounding as the analysis screen.
create or replace function community_private.social_study_records(p_peer uuid,p_start date,p_end date)
returns table(study_day date,questions numeric,minutes numeric,estimated boolean,active boolean)
language sql stable security definer set search_path='' as $$
  with mock_totals as (
    select m.id,m.exam_date,m.exam_type,m.duration_minutes,count(s.id) subject_count,
      coalesce(sum(coalesce(s.correct,0)::numeric+coalesce(s.incorrect,0)+coalesce(s.empty,0)),0) total_questions
    from (select e.id,e.exam_date,e.exam_type,coalesce((to_jsonb(e)->>'duration_minutes')::integer,0) duration_minutes
      from public.mock_exams e where e.student_id=p_peer and e.exam_date<=p_end and (p_start is null or e.exam_date>=p_start)) m
    left join public.mock_exam_subjects s on s.mock_exam_id=m.id group by m.id,m.exam_date,m.exam_type,m.duration_minutes
  ), mock_duration as (
    select m.*,case when duration_minutes>0 then duration_minutes else case exam_type when 'TYT' then 165 when 'AYT' then 180 when 'LGS' then 155 when 'KPSS' then 130 else round(total_questions*1.375) end end exam_minutes
    from mock_totals m
  ), mock_records as (
    select m.exam_date as study_day,0::numeric questions,m.exam_minutes::numeric minutes,m.duration_minutes<=0 estimated,0::numeric answered
    from mock_duration m where m.subject_count=0
    union all
    select m.exam_date,coalesce(s.correct,0)::numeric+coalesce(s.incorrect,0)+coalesce(s.empty,0),
      case when m.total_questions>0 then round(m.exam_minutes*(coalesce(s.correct,0)::numeric+coalesce(s.incorrect,0)+coalesce(s.empty,0))/m.total_questions) else 0 end,
      m.duration_minutes<=0,coalesce(s.correct,0)::numeric+coalesce(s.incorrect,0)
    from mock_duration m join public.mock_exam_subjects s on s.mock_exam_id=m.id
  ), branch_base as (
    select e.exam_date,coalesce(e.correct,0)::numeric+coalesce(e.incorrect,0)+coalesce(e.empty,0) questions,
      coalesce(e.correct,0)::numeric+coalesce(e.incorrect,0) answered,coalesce((to_jsonb(e)->>'duration_minutes')::integer,0) duration_minutes,
      to_jsonb(e)->>'exam_type' exam_type
    from public.exams e where e.student_id=p_peer and e.exam_date<=p_end and (p_start is null or e.exam_date>=p_start)
  ), branch_records as (
    select b.exam_date,b.questions,case when b.duration_minutes>0 then b.duration_minutes else round(b.questions*case b.exam_type when 'AYT' then 180::numeric/160 when 'LGS' then 155::numeric/90 when 'KPSS' then 130::numeric/120 else 165::numeric/120 end) end minutes,
      b.duration_minutes<=0 estimated,b.answered from branch_base b
  ), records as (
    select d.study_date study_day,coalesce(d.correct,0)::numeric+coalesce(d.incorrect,0)+coalesce(d.empty,0) questions,
      coalesce(d.duration_minutes,0)::numeric minutes,false estimated,coalesce(d.correct,0)::numeric+coalesce(d.incorrect,0) answered
    from public.daily_logs d where d.student_id=p_peer and d.study_date<=p_end and (p_start is null or d.study_date>=p_start)
    union all select * from branch_records
    union all select * from mock_records
  )
  select r.study_day,r.questions,r.minutes,r.estimated and r.minutes>0,r.minutes>0 or r.answered>0 from records r;
$$;

-- Lifetime aggregates are evaluated only on a visited profile, after its independent visibility check.
create or replace function community_private.social_study_profile(p_actor uuid,p_peer uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_visibility text; v_stats jsonb; v_today date := (now() at time zone 'Europe/Istanbul')::date;
begin
  if p_peer is null or community_private.blocked(p_actor,p_peer) or not community_private.social_active(p_peer) then return null; end if;
  select coalesce(s.study_visibility,'private') into v_visibility from community_private.members m left join community_private.social_profiles s on s.account_id=m.account_id where m.account_id=p_peer;
  if v_visibility='community' or (v_visibility='friends' and community_private.social_relationship(p_actor,p_peer)='friend') then
    with records as (select * from community_private.social_study_records(p_peer,null,v_today)),
    active_dates as (select distinct study_day from records where active),
    numbered as (select study_day,study_day-(row_number() over(order by study_day))::integer island from active_dates),
    runs as (select count(*) days,max(study_day) end_day from numbered group by island)
    select jsonb_build_object('currentStreak',coalesce((select max(days) from runs where end_day>=v_today-1),0),
      'longestStreak',coalesce((select max(days) from runs),0),
      'totalQuestions',coalesce((select sum(questions) from records),0)) into v_stats;
  end if;
  return jsonb_build_object('studyVisibility',v_visibility,'studyStats',v_stats);
end $$;

create or replace function community_private.social_period_totals(p_peer uuid,p_start date,p_end date)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('minutes',coalesce(sum(r.minutes),0),'solved',coalesce(sum(r.questions),0),'estimated',coalesce(bool_or(r.estimated),false))
  from community_private.social_study_records(p_peer,p_start,p_end) r;
$$;

create or replace function community_private.social_read(p_kind text,p_alias text,p_query text,p_limit integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_social(false); peer uuid; result jsonb; v_days integer; v_start date; v_today date := (now() at time zone 'Europe/Istanbul')::date;
begin
  if p_limit is null or p_limit not between 1 and 100 then raise exception 'Geçersiz sınır.' using errcode='22023'; end if;
  if p_kind='settings' then
    select jsonb_build_object('username',m.alias,'visibility',coalesce(s.achievement_visibility,'private'),'discoverable',coalesce(s.discoverable,false),'studyVisibility',coalesce(s.study_visibility,'private'),'compareWithFriends',coalesce(s.compare_with_friends,false)) into result
    from community_private.members m left join community_private.social_profiles s on s.account_id=m.account_id where m.account_id=actor; return result;
  elsif p_kind='study_comparison' then
    if p_query is null or p_query not in ('7','30') then raise exception 'Geçersiz dönem.' using errcode='22023'; end if;
    v_days:=p_query::integer; v_start:=v_today-(v_days-1);
    select jsonb_build_object('days',v_days,'start',v_start,'end',v_today,'own',community_private.social_period_totals(actor,v_start,v_today),
      'friends',coalesce(jsonb_agg(jsonb_build_object('username',friends.alias)||community_private.social_period_totals(friends.account_id,v_start,v_today) order by friends.alias),'[]'::jsonb)) into result
    from (select m.account_id,m.alias from community_private.members m join community_private.social_profiles s on s.account_id=m.account_id
      where m.account_id<>actor and s.compare_with_friends and community_private.social_active(m.account_id)
        and not community_private.blocked(actor,m.account_id) and community_private.social_relationship(actor,m.account_id)='friend'
        and (p_alias is null or lower(m.alias)=lower(btrim(p_alias))) order by m.alias limit p_limit) friends;
    return result;
  elsif p_kind in ('profile','thread') then
    peer:=community_private.social_peer(actor,p_alias);
    if p_kind='profile' then
      result:=community_private.social_profile(actor,peer);
      if result is null then return null; end if;
      return result || community_private.social_study_profile(actor,peer);
    end if;
    if peer is null or community_private.social_relationship(actor,peer)<>'friend' then raise exception 'Sohbet erişimi yok.' using errcode='42501'; end if;
    select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'own',m.sender_id=actor,'text',case when m.hidden_at is null then m.content else 'Moderasyon tarafından kaldırıldı.' end,'hidden',m.hidden_at is not null,'at',m.created_at,'read',m.read_at is not null) order by m.created_at,m.id),'[]'::jsonb) into result
    from (select * from community_private.direct_messages where (sender_id=actor and receiver_id=peer) or (sender_id=peer and receiver_id=actor) order by created_at desc,id desc limit p_limit) m;
    return result;
  elsif p_kind in ('directory','friends','requests','inbox') then
    select coalesce(jsonb_agg(rows.profile order by rows.alias),'[]'::jsonb) into result from (
      select m.alias,community_private.social_profile(actor,m.account_id) || case when p_kind='inbox' then jsonb_build_object(
        'last',(select jsonb_build_object('text',case when d.hidden_at is null then d.content else 'Moderasyon tarafından kaldırıldı.' end,'own',d.sender_id=actor,'at',d.created_at) from community_private.direct_messages d where (d.sender_id=actor and d.receiver_id=m.account_id) or (d.sender_id=m.account_id and d.receiver_id=actor) order by d.created_at desc,d.id desc limit 1),
        'unread',(select count(*) from community_private.direct_messages d where d.sender_id=m.account_id and d.receiver_id=actor and d.read_at is null and d.hidden_at is null)) else '{}'::jsonb end profile
      from community_private.members m left join community_private.social_profiles s on s.account_id=m.account_id
      where m.account_id<>actor and community_private.social_active(m.account_id) and not community_private.blocked(actor,m.account_id) and
        ((p_kind='directory' and coalesce(s.discoverable,false)) or (p_kind in ('friends','inbox') and community_private.social_relationship(actor,m.account_id)='friend') or (p_kind='requests' and community_private.social_relationship(actor,m.account_id) in ('incoming','outgoing')))
        and strpos(lower(m.alias),lower(coalesce(btrim(p_query),'')))>0
      order by m.alias limit p_limit) rows; return result;
  end if;
  raise exception 'Geçersiz okuma.' using errcode='22023';
end $$;

-- Her iki üye aynı sırada kilitlenir. Engel/arkadaşlık/mesaj işlemleri aynı çift üzerinde serileşir.
create or replace function community_private.social_write(p_action text,p_request uuid,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_social(true); peer uuid; relation text; receipt community_private.action_receipts%rowtype; v_id uuid; v_text text; v_visibility text; v_study_visibility text; v_compare boolean; result jsonb:=jsonb_build_object('status','ok');
begin
  if p_action is null or p_request is null or p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>8000 then raise exception 'Geçersiz istek.' using errcode='22023'; end if;
  select * into receipt from community_private.action_receipts where actor_id=actor and request_id=p_request;
  if found then
    if receipt.action <> ('social_'||p_action) or receipt.payload<>p_payload then raise exception 'İstek kimliği çakıştı.' using errcode='22023'; end if;
    return receipt.result;
  end if;
  if p_action in ('profile_update','report_message') then
    perform 1 from community_private.members where account_id=actor for update;
  else
    peer:=community_private.social_peer(actor,p_payload->>'username');
    if p_action='unblock' then
      select m.account_id into peer from community_private.members m join community_private.blocks b on b.blocked_id=m.account_id and b.blocker_id=actor where lower(m.alias)=lower(btrim(p_payload->>'username')) and b.profile_block;
    end if;
    if peer is null then raise exception 'Öğrenci bulunamadı.' using errcode='42501'; end if;
    perform 1 from community_private.members where account_id in (actor,peer) order by account_id for update;
    if not community_private.social_active(peer) or (p_action<>'unblock' and community_private.blocked(actor,peer)) then raise exception 'Bağlantı kullanılamıyor.' using errcode='42501'; end if;
  end if;
  if not community_private.social_active(actor) then raise exception 'Topluluk erişimi yok.' using errcode='42501'; end if;
  select * into receipt from community_private.action_receipts where actor_id=actor and request_id=p_request;
  if found then
    if receipt.action <> ('social_'||p_action) or receipt.payload<>p_payload then raise exception 'İstek kimliği çakıştı.' using errcode='22023'; end if;
    return receipt.result;
  end if;
  if p_action='profile_update' then
    v_text:=lower(btrim(p_payload->>'username')); v_visibility:=p_payload->>'visibility'; v_study_visibility:=p_payload->>'studyVisibility'; v_compare:=(p_payload->>'compareWithFriends')::boolean;
    if v_text is null or v_text !~ '^[a-z0-9_]{3,24}$' or v_text ~ '^[0-9_]+$' or v_text ~ '[0-9]{7}' or v_visibility is null or v_visibility not in ('community','friends','private') or (v_study_visibility is not null and v_study_visibility not in ('community','friends','private')) then raise exception 'Geçersiz profil.' using errcode='22023'; end if;
    update community_private.members set alias=v_text where account_id=actor;
    insert into community_private.social_profiles(account_id,discoverable,achievement_visibility,study_visibility,compare_with_friends) values(actor,coalesce((p_payload->>'discoverable')::boolean,false),v_visibility,coalesce(v_study_visibility,'private'),coalesce(v_compare,false))
      on conflict(account_id) do update set discoverable=coalesce((p_payload->>'discoverable')::boolean,community_private.social_profiles.discoverable),achievement_visibility=excluded.achievement_visibility,study_visibility=coalesce(v_study_visibility,community_private.social_profiles.study_visibility),compare_with_friends=coalesce(v_compare,community_private.social_profiles.compare_with_friends);
  elsif p_action='report_message' then
    v_id:=(p_payload->>'messageId')::uuid;
    if not exists(select 1 from community_private.direct_messages where id=v_id and receiver_id=actor) then raise exception 'Mesaj bulunamadı.' using errcode='42501'; end if;
    insert into community_private.message_reports(message_id,reporter_id,reason) values(v_id,actor,p_payload->>'reason') on conflict do nothing;
  else
    relation:=community_private.social_relationship(actor,peer);
    if p_action='request' and relation='none' then
      if (select count(*) from community_private.action_receipts where actor_id=actor and action='social_request' and created_at>now()-interval '24 hours')>=20 then raise exception 'Günlük arkadaşlık isteği sınırı doldu.' using errcode='22023'; end if;
      if not exists(select 1 from community_private.social_profiles where account_id=actor and discoverable) then raise exception 'Önce topluluk profilini aç.' using errcode='42501'; end if;
      insert into community_private.friendships(member_low,member_high,requester) values(least(actor,peer),greatest(actor,peer),actor);
    elsif p_action='accept' and relation='incoming' then
      update community_private.friendships set accepted_at=now() where member_low=least(actor,peer) and member_high=greatest(actor,peer);
    elsif (p_action='cancel' and relation='outgoing') or (p_action='decline' and relation='incoming') or (p_action='remove' and relation='friend') then
      delete from community_private.friendships where member_low=least(actor,peer) and member_high=greatest(actor,peer);
    elsif p_action='block' then
      insert into community_private.blocks(blocker_id,blocked_id,profile_block) values(actor,peer,true) on conflict do nothing;
    elsif p_action='unblock' then
      delete from community_private.blocks where blocker_id=actor and blocked_id=peer;
    elsif p_action='send' and relation='friend' then
      v_text:=btrim(p_payload->>'text');
      if v_text is null or char_length(v_text) not between 1 and 1000 then raise exception 'Geçersiz mesaj.' using errcode='22023'; end if;
      insert into community_private.direct_messages(sender_id,receiver_id,content) values(actor,peer,v_text) returning id into v_id;
      result:=result||jsonb_build_object('id',v_id);
    elsif p_action='read' and relation='friend' then
      update community_private.direct_messages set read_at=now() where sender_id=peer and receiver_id=actor and read_at is null;
    else raise exception 'Bu işlem kullanılamıyor.' using errcode='42501'; end if;
  end if;
  insert into community_private.action_receipts(actor_id,request_id,action,payload,result) values(actor,p_request,'social_'||p_action,p_payload,result);
  return result;
end $$;

create or replace function community_private.clear_blocked_friendship()
returns trigger language plpgsql security definer set search_path='' as $$ begin
  delete from community_private.friendships where member_low=least(new.blocker_id,new.blocked_id) and member_high=greatest(new.blocker_id,new.blocked_id);
  return new;
end $$;
drop trigger if exists community_clear_friend_on_block on community_private.blocks;
create trigger community_clear_friend_on_block after insert on community_private.blocks for each row execute function community_private.clear_blocked_friendship();
create or replace function public.community_social_read(p_kind text,p_alias text default null,p_query text default null,p_limit integer default 30)
returns jsonb language sql security invoker set search_path='' as $$ select community_private.social_read(p_kind,p_alias,p_query,p_limit); $$;
create or replace function public.community_social_write(p_action text,p_request uuid,p_payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select community_private.social_write(p_action,p_request,p_payload); $$;
revoke all on function community_private.assert_social(boolean),community_private.social_active(uuid),community_private.social_relationship(uuid,uuid),community_private.social_peer(uuid,text),community_private.social_profile(uuid,uuid),community_private.social_study_records(uuid,date,date),community_private.social_study_profile(uuid,uuid),community_private.social_period_totals(uuid,date,date),community_private.social_read(text,text,text,integer),community_private.social_write(text,uuid,jsonb),community_private.clear_blocked_friendship(),public.community_social_read(text,text,text,integer),public.community_social_write(text,uuid,jsonb) from public,anon,authenticated;
grant execute on function community_private.social_read(text,text,text,integer),community_private.social_write(text,uuid,jsonb),public.community_social_read(text,text,text,integer),public.community_social_write(text,uuid,jsonb) to authenticated;
commit;
