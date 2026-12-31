-- Soru ve çözüm paylaşımını doğrudan yayınla; fotoğraf varsa önce güvenli yüklemeyi tamamla.
-- Öğrenci bildirimleri içeriği gizler. Önceki kayıtlar toplu olarak değiştirilmez.
-- Temel, sosyal, pilot, otomatik katılım ve puan geçişlerinden sonra uygulanır.
begin;

create or replace function community_private.write(p_action text,p_request uuid,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_actor uuid := community_private.assert_member(true); v_member community_private.members%rowtype; v_receipt community_private.action_receipts%rowtype;
  v_question community_private.questions%rowtype; v_solution community_private.solutions%rowtype; v_id uuid; v_result jsonb; v_target uuid; v_enabled boolean; v_reward smallint; v_state text;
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
    if p_action='create_question' then
      select visibility into v_state from community_private.questions where id=(v_receipt.result->>'id')::uuid and author_id=v_actor;
    elsif p_action='create_solution' then
      select visibility into v_state from community_private.solutions where id=(v_receipt.result->>'id')::uuid and author_id=v_actor;
    end if;
    return case when v_state is not null then v_receipt.result||jsonb_build_object('status',v_state) else v_receipt.result end;
  end if;
  if p_action='create_question' then
    v_reward:=coalesce((p_payload->>'reward')::smallint,10);
    if v_reward not in (5,10,15,20,30,50) then raise exception 'Geçersiz çözüm ödülü.' using errcode='22023'; end if;
    if (select count(*) from community_private.questions where author_id=v_actor and created_at>now()-interval '24 hours')>=3 then raise exception 'Günlük soru sınırı doldu.' using errcode='22023'; end if;
    insert into community_private.questions(author_id,topic_id,grade,anonymous,body,caption,difficulty,expects_media,reward_points,visibility,published_at)
    values(v_actor,p_payload->>'topicId',v_member.grade,coalesce((p_payload->>'anonymous')::boolean,true),btrim(p_payload->>'question'),coalesce(p_payload->>'caption',''),coalesce(p_payload->>'difficulty','Belirtilmemiş'),coalesce((p_payload->>'hasMedia')::boolean,false),v_reward,
      case when coalesce((p_payload->>'hasMedia')::boolean,false) then 'pending' else 'published' end,
      case when not coalesce((p_payload->>'hasMedia')::boolean,false) then now() end) returning id,visibility into v_id,v_state;
    v_result := jsonb_build_object('id',v_id,'status',v_state);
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
      insert into community_private.solutions(question_id,author_id,anonymous,body,expects_media,visibility) values(v_question.id,v_actor,coalesce((p_payload->>'anonymous')::boolean,true),btrim(p_payload->>'text'),coalesce((p_payload->>'hasMedia')::boolean,false),
        case when coalesce((p_payload->>'hasMedia')::boolean,false) then 'pending' else 'published' end) returning id,visibility into v_id,v_state;
      v_result := jsonb_build_object('id',v_id,'status',v_state);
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
      if coalesce(v_solution.author_id,v_question.author_id)=v_actor then raise exception 'Kendi içeriğini geri çekebilirsin.' using errcode='42501'; end if;
      insert into community_private.reports(reporter_id,question_id,solution_id,reason)
        values(v_actor,v_question.id,v_solution.id,p_payload->>'reason') returning id into v_id;
      v_result:=jsonb_build_object('status',case when v_id is null then 'already_reported' else 'hidden' end);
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

create or replace function community_private.media_access(p_question uuid,p_solution uuid,p_upload boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); q community_private.questions%rowtype; s community_private.solutions%rowtype; owner uuid; state text; expected boolean; ready boolean; mid uuid;
begin
  if not exists(select 1 from community_private.control where singleton and media_enabled) then raise exception 'Görseller şu anda kapalı.' using errcode='42501'; end if;
  select * into q from community_private.questions where id=p_question;
  if not found then raise exception 'İçerik bulunamadı.' using errcode='42501'; end if;
  if p_solution is not null then
    select * into s from community_private.solutions where id=p_solution and question_id=p_question;
    if not found then raise exception 'İçerik bulunamadı.' using errcode='42501'; end if;
    owner:=s.author_id;state:=s.visibility;expected:=s.expects_media;ready:=s.media_ready;mid:=s.id;
  else owner:=q.author_id;state:=q.visibility;expected:=q.expects_media;ready:=q.media_ready;mid:=q.id; end if;
  if p_upload then
    perform community_private.assert_member(true);
    if owner<>actor or not expected or (not ready and state<>'pending')
      or (not ready and p_solution is not null and (q.visibility<>'published' or not community_private.social_active(q.author_id) or community_private.blocked(actor,q.author_id)))
      then raise exception 'Görsel yükleme yetkisi yok.' using errcode='42501'; end if;
  elsif not community_private.is_moderator(true) then
    perform community_private.assert_member(false);
    if not community_private.visible_question(q.id,actor) or
      (owner<>actor and (q.visibility<>'published' or state<>'published' or not community_private.social_active(owner) or community_private.blocked(actor,owner)))
      then raise exception 'Görsel erişimi yok.' using errcode='42501'; end if;
  end if;
  return jsonb_build_object('ready',ready,'status',state,'path',(select object_path from community_private.media where content_id=mid));
end $$;

-- Sadece sunucudaki servis rolü yeniden kodlanmış nesneyi bekleyen kayda bağlayabilir.
create or replace function public.community_media_attach(p_actor uuid,p_question uuid,p_solution uuid,p_path text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid; state text; expected boolean; ready boolean; mid uuid; kind text; q community_private.questions%rowtype;
begin
  if not exists(select 1 from community_private.control where singleton and read_enabled and write_enabled and media_enabled)
     or not community_private.social_active(p_actor) then raise exception 'Görsel yükleme kapalı.' using errcode='42501'; end if;
  if p_solution is null then
    select author_id,visibility,expects_media,media_ready,id into owner,state,expected,ready,mid from community_private.questions where id=p_question for update;
    kind:='question';
  else
    select * into q from community_private.questions where id=p_question for update;
    if not found or q.visibility<>'published' or not community_private.social_active(q.author_id) or community_private.blocked(p_actor,q.author_id) then
      raise exception 'Soru yayında değil.' using errcode='42501'; end if;
    select author_id,visibility,expects_media,media_ready,id into owner,state,expected,ready,mid from community_private.solutions where id=p_solution and question_id=p_question for update;
    kind:='solution';
  end if;
  if owner is distinct from p_actor or state<>'pending' or not expected or ready then raise exception 'Görsel bağlanamadı.' using errcode='42501'; end if;
  if not exists(select 1 from storage.objects where bucket_id='community-media' and name=p_path) then raise exception 'Görsel bulunamadı.' using errcode='22023'; end if;
  insert into community_private.media(content_id,kind,owner_id,object_path) values(mid,kind,owner,p_path);
  if kind='question' then
    update community_private.questions set media_ready=true,visibility='published',published_at=coalesce(published_at,now()) where id=mid;
  else
    update community_private.solutions set media_ready=true,visibility='published' where id=mid;
  end if;
  return jsonb_build_object('ready',true,'status','published');
end $$;
revoke all on function public.community_media_attach(uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.community_media_attach(uuid,uuid,uuid,text) to service_role;

-- Bir üye aynı değiştirilemez içeriği yeniden gizletemez; yetkili kararı korunur.
create or replace function community_private.check_report()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if exists(select 1 from community_private.reports where reporter_id=new.reporter_id and question_id=new.question_id
      and solution_id is not distinct from new.solution_id) then return null; end if;
  if (select count(*) from community_private.reports where reporter_id=new.reporter_id and created_at>now()-interval '24 hours')>=20 then
    raise exception 'Günlük bildirim sınırı doldu.' using errcode='22023'; end if;
  if new.solution_id is null then
    update community_private.questions set visibility='hidden' where id=new.question_id and visibility='published';
    delete from community_private.accepted_solutions where question_id=new.question_id;
  else
    update community_private.solutions set visibility='hidden',verified=false where id=new.solution_id and visibility='published';
    delete from community_private.accepted_solutions where solution_id=new.solution_id;
  end if;
  return new;
end $$;
drop trigger if exists community_check_report on community_private.reports;
create trigger community_check_report before insert on community_private.reports for each row execute function community_private.check_report();

-- Fotoğrafı tamamlanmamış gönderi öğrenci yüklemesi bekler; içerik incelemesi gerektirmez.
create or replace function community_private.review_queue(p_kind text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  if not community_private.is_moderator(true) then raise exception 'Moderasyon yetkisi yok.' using errcode='42501'; end if;
  if p_kind='members' then
    select coalesce(jsonb_agg(to_jsonb(r) order by r.requested_at),'[]') into result from (
      select m.alias username,p.full_name as name,m.grade,m.admission status,m.requested_at,m.rules_version,m.left_at
      from community_private.members m join public.profiles p on p.id=m.account_id
      order by case when m.admission='pending' then 0 else 1 end,m.requested_at limit 200
    ) r;
  elsif p_kind='messages' then
    select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at),'[]') into result from (
      select d.id,d.content as text,m.alias author,r.reason,r.created_at
        from community_private.message_reports r join community_private.direct_messages d on d.id=r.message_id
        join community_private.members m on m.account_id=d.sender_id where r.resolved_at is null order by r.created_at limit 100
    ) r;
  elsif p_kind in ('content','published') then
    select coalesce(jsonb_agg(to_jsonb(r) order by r.priority,r.created_at),'[]') into result from (
      select q.id question_id,null::uuid solution_id,q.body as text,q.caption,m.alias author,t.subject,t.name topic,q.visibility status,
        q.expects_media,q.media_ready,q.created_at,null::text question_text,false question_media_ready,
        coalesce((select jsonb_agg(distinct reason) from community_private.reports where question_id=q.id and solution_id is null and resolved_at is null),'[]') reasons,
        case when exists(select 1 from community_private.reports where question_id=q.id and solution_id is null and resolved_at is null) then 0 else 1 end priority
      from community_private.questions q join community_private.members m on m.account_id=q.author_id join community_private.topics t on t.id=q.topic_id
      where (p_kind='content' and ((q.visibility='pending' and (not q.expects_media or q.media_ready)) or exists(select 1 from community_private.reports where question_id=q.id and solution_id is null and resolved_at is null))) or (p_kind='published' and q.visibility='published')
      union all
      select q.id,s.id,s.body,''::text,m.alias,t.subject,t.name,s.visibility,s.expects_media,s.media_ready,s.created_at,q.body,q.media_ready,
        coalesce((select jsonb_agg(distinct reason) from community_private.reports where solution_id=s.id and resolved_at is null),'[]'),
        case when exists(select 1 from community_private.reports where solution_id=s.id and resolved_at is null) then 0 else 1 end
      from community_private.solutions s join community_private.questions q on q.id=s.question_id join community_private.members m on m.account_id=s.author_id join community_private.topics t on t.id=q.topic_id
      where (p_kind='content' and ((s.visibility='pending' and (not s.expects_media or s.media_ready)) or exists(select 1 from community_private.reports where solution_id=s.id and resolved_at is null))) or (p_kind='published' and s.visibility='published' and q.visibility='published')
      order by priority,created_at limit 100
    ) r;
  else raise exception 'Geçersiz kuyruk.' using errcode='22023'; end if;
  return result;
end $$;

commit;
