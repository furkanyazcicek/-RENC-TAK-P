-- Topluluk: yerel aday şema. Varsayılan kapalı, mevcut akademik tablolara yazmaz.
-- Bu geçiş gerçek Supabase projesine uygulanmadan önce ayrı canlı onay ve prova gerekir.
begin;
create schema if not exists community_private;
revoke all on schema community_private from public, anon, authenticated;
-- İstemci yalnız doğrulanmış aşağıdaki dar işlevleri çalıştırabilir.
grant usage on schema community_private to authenticated;

create table if not exists community_private.control (
  singleton boolean primary key default true check (singleton),
  read_enabled boolean not null default false,
  write_enabled boolean not null default false
);
insert into community_private.control(singleton) values(true) on conflict do nothing;

create table if not exists community_private.members (
  account_id uuid primary key references auth.users(id),
  alias text not null unique check (char_length(alias) between 3 and 24 and alias ~ '^[a-zA-Z0-9_]+$'),
  grade smallint not null check (grade between 5 and 13),
  admission text not null default 'pending' check (admission in ('pending','active','suspended')),
  rules_version text not null,
  admitted_at timestamptz
);
create table if not exists community_private.moderators (
  account_id uuid primary key references auth.users(id),
  can_review boolean not null default false,
  can_verify boolean not null default false
);
create table if not exists community_private.topics (
  id text primary key,
  subject_id text not null,
  context text not null,
  subject text not null,
  name text not null
);
create table if not exists community_private.questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references community_private.members(account_id),
  topic_id text not null references community_private.topics(id),
  grade smallint not null check (grade between 5 and 13),
  anonymous boolean not null default true,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  caption text not null default '' check (char_length(caption) <= 1000),
  difficulty text not null default 'Belirtilmemiş' check (difficulty in ('Belirtilmemiş','Kolay','Orta','Zor')),
  expects_media boolean not null default false,
  media_ready boolean not null default false,
  visibility text not null default 'pending' check (visibility in ('pending','published','hidden','rejected','withdrawn')),
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists community_private.solutions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references community_private.questions(id),
  author_id uuid not null references community_private.members(account_id),
  anonymous boolean not null default true,
  body text not null check (char_length(btrim(body)) between 1 and 3000),
  expects_media boolean not null default false,
  media_ready boolean not null default false,
  visibility text not null default 'pending' check (visibility in ('pending','published','hidden','rejected','withdrawn')),
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  unique(question_id, author_id),
  unique(question_id, id)
);
alter table community_private.questions add column if not exists difficulty text not null default 'Belirtilmemiş' check (difficulty in ('Belirtilmemiş','Kolay','Orta','Zor'));
alter table community_private.questions add column if not exists expects_media boolean not null default false;
alter table community_private.questions add column if not exists media_ready boolean not null default false;
alter table community_private.solutions add column if not exists expects_media boolean not null default false;
alter table community_private.solutions add column if not exists media_ready boolean not null default false;
create table if not exists community_private.accepted_solutions (
  question_id uuid primary key references community_private.questions(id),
  solution_id uuid not null,
  foreign key (question_id, solution_id) references community_private.solutions(question_id,id)
);
create table if not exists community_private.question_reactions (
  question_id uuid not null references community_private.questions(id),
  actor_id uuid not null references community_private.members(account_id),
  created_at timestamptz not null default now(),
  primary key(question_id,actor_id)
);
create table if not exists community_private.solution_votes (
  solution_id uuid not null references community_private.solutions(id),
  actor_id uuid not null references community_private.members(account_id),
  created_at timestamptz not null default now(),
  primary key(solution_id,actor_id)
);
create table if not exists community_private.saved_questions (
  question_id uuid not null references community_private.questions(id),
  owner_id uuid not null references community_private.members(account_id),
  primary key(question_id,owner_id)
);
create table if not exists community_private.blocks (
  blocker_id uuid not null references community_private.members(account_id),
  blocked_id uuid not null references community_private.members(account_id),
  primary key(blocker_id,blocked_id),
  check (blocker_id <> blocked_id)
);
create table if not exists community_private.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references community_private.members(account_id),
  question_id uuid not null references community_private.questions(id),
  solution_id uuid,
  reason text not null check (reason in ('privacy','abuse','spam','copyright','academic','safety')),
  created_at timestamptz not null default now(),
  foreign key (question_id, solution_id) references community_private.solutions(question_id,id)
);
create table if not exists community_private.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references community_private.moderators(account_id),
  question_id uuid not null references community_private.questions(id),
  solution_id uuid,
  decision text not null,
  reason text not null check (char_length(btrim(reason)) between 1 and 1000),
  created_at timestamptz not null default now(),
  foreign key (question_id,solution_id) references community_private.solutions(question_id,id)
);
create table if not exists community_private.action_receipts (
  actor_id uuid not null references auth.users(id),
  request_id uuid not null,
  action text not null,
  payload jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now(),
  primary key(actor_id,request_id)
);
create index if not exists community_questions_feed on community_private.questions(visibility,published_at desc,id desc);
create index if not exists community_questions_topic on community_private.questions(topic_id,visibility,published_at desc,id desc);
create index if not exists community_solutions_question on community_private.solutions(question_id,visibility);
create index if not exists community_solutions_actor on community_private.solutions(author_id,created_at);
create index if not exists community_questions_actor on community_private.questions(author_id,created_at);
create index if not exists community_votes_actor on community_private.solution_votes(actor_id,created_at);
create index if not exists community_blocks_reverse on community_private.blocks(blocked_id,blocker_id);

-- Özel alanın her tablosu normal SQL rollerine kapalıdır, RLS varsayılan reddi uygular.
do $$ declare rel record; begin
  for rel in select tablename from pg_catalog.pg_tables where schemaname='community_private' loop
    execute format('alter table community_private.%I enable row level security', rel.tablename);
    execute format('revoke all on community_private.%I from public, anon, authenticated', rel.tablename);
  end loop;
end $$;

create or replace function community_private.assert_member(p_write boolean default false)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_actor uuid := auth.uid();
begin
  if v_actor is null or not exists (
    select 1 from community_private.control c where c.singleton and c.read_enabled and (not p_write or c.write_enabled)
  ) or not exists (
    select 1 from community_private.members m join public.profiles p on p.id=m.account_id
    where m.account_id=v_actor and m.admission='active' and m.admitted_at is not null and p.role='student'
  ) then raise exception 'Topluluk erişimi yok.' using errcode='42501'; end if;
  return v_actor;
end $$;

create or replace function community_private.blocked(p_left uuid,p_right uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from community_private.blocks b where (b.blocker_id=p_left and b.blocked_id=p_right) or (b.blocker_id=p_right and b.blocked_id=p_left));
$$;

create or replace function community_private.visible_question(p_id uuid,p_actor uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from community_private.questions q join community_private.members m on m.account_id=q.author_id
  where q.id=p_id and (q.author_id=p_actor or (q.visibility='published' and m.admission='active' and not community_private.blocked(p_actor,q.author_id))));
$$;

-- JSON alanları açık beyaz liste. Sahip UUID'si, bildiren kişi, oy sahipleri ve özel üyelik verisi dönmez.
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
    'difficulty',q.difficulty,'hasMedia',q.media_ready,'expectsMedia',q.expects_media,
    'solved',exists(select 1 from community_private.accepted_solutions a join community_private.solutions s on s.id=a.solution_id join community_private.members sm on sm.account_id=s.author_id where a.question_id=q.id and s.visibility='published' and sm.admission='active' and not community_private.blocked(p_actor,s.author_id)),
    'likes',(select count(*) from community_private.question_reactions r join community_private.members rm on rm.account_id=r.actor_id and rm.admission='active' where r.question_id=q.id and not community_private.blocked(p_actor,r.actor_id)),
    'liked',exists(select 1 from community_private.question_reactions r where r.question_id=q.id and r.actor_id=p_actor),
    'saved',exists(select 1 from community_private.saved_questions r where r.question_id=q.id and r.owner_id=p_actor),
    'solutionCount',(select count(*) from community_private.solutions s join community_private.members sm on sm.account_id=s.author_id and sm.admission='active' where s.question_id=q.id and s.visibility='published' and not community_private.blocked(p_actor,s.author_id)))
  into v_result from community_private.questions q join community_private.members m on m.account_id=q.author_id join community_private.topics t on t.id=q.topic_id where q.id=p_id;
  if p_detail then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',s.id,'author',case when s.anonymous then 'Anonim öğrenci' else m.alias end,
      'anonymous',s.anonymous,'own',s.author_id=p_actor,'text',s.body,'status',s.visibility,'verified',s.verified,
      'hasMedia',s.media_ready,'expectsMedia',s.expects_media,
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

create or replace function community_private.read(p_kind text,p_id uuid,p_topic text,p_before timestamptz,p_before_id uuid,p_limit integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_actor uuid := community_private.assert_member(false); v_result jsonb;
begin
  if p_kind='detail' then return community_private.get_question(p_id,v_actor,true); end if;
  if p_kind not in ('feed','mine','saved') then raise exception 'Geçersiz okuma.' using errcode='22023'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 30 or (p_before is null) <> (p_before_id is null) then raise exception 'Geçersiz sayfalama.' using errcode='22023'; end if;
  select coalesce(jsonb_agg(community_private.get_question(rows.id,v_actor,false) order by rows.sort_at desc,rows.id desc),'[]'::jsonb) into v_result
  from (
    select q.id,coalesce(q.published_at,q.created_at) sort_at from community_private.questions q
    where community_private.visible_question(q.id,v_actor)
      and (p_topic is null or q.topic_id=p_topic)
      and ((p_kind='mine' and q.author_id=v_actor) or (q.visibility='published' and (p_kind='feed' or (p_kind='saved' and exists(select 1 from community_private.saved_questions s where s.question_id=q.id and s.owner_id=v_actor)))))
      and (p_before is null or (coalesce(q.published_at,q.created_at),q.id)<(p_before,p_before_id))
    order by sort_at desc,q.id desc limit p_limit
  ) rows;
  return v_result;
end $$;

-- Her yazı doğrulanmış aktörün satır kilidi ile serileştirilir. Aynı istek değişik veriyle çalıştırılamaz.
create or replace function community_private.write(p_action text,p_request uuid,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_actor uuid := community_private.assert_member(true); v_member community_private.members%rowtype; v_receipt community_private.action_receipts%rowtype;
  v_question community_private.questions%rowtype; v_solution community_private.solutions%rowtype; v_id uuid; v_result jsonb; v_target uuid; v_enabled boolean;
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
    if (select count(*) from community_private.questions where author_id=v_actor and created_at>now()-interval '24 hours')>=3 then raise exception 'Günlük soru sınırı doldu.' using errcode='22023'; end if;
    insert into community_private.questions(author_id,topic_id,grade,anonymous,body,caption,difficulty,expects_media)
    values(v_actor,p_payload->>'topicId',v_member.grade,coalesce((p_payload->>'anonymous')::boolean,true),btrim(p_payload->>'question'),coalesce(p_payload->>'caption',''),coalesce(p_payload->>'difficulty','Belirtilmemiş'),coalesce((p_payload->>'hasMedia')::boolean,false)) returning id into v_id;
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

create or replace function community_private.moderate(p_question uuid,p_solution uuid,p_decision text,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=auth.uid(); v_mod community_private.moderators%rowtype; v_q community_private.questions%rowtype; v_s community_private.solutions%rowtype;
begin
  if v_actor is null then raise exception 'Oturum gerekli.' using errcode='42501'; end if;
  select * into v_mod from community_private.moderators where account_id=v_actor and exists(select 1 from public.profiles p where p.id=v_actor and p.role='teacher');
  if not found then raise exception 'Moderasyon yetkisi yok.' using errcode='42501'; end if;
  if p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000 then raise exception 'Gerekçe gerekli.' using errcode='22023'; end if;
  select * into v_q from community_private.questions where id=p_question for update;
  if not found or v_q.author_id=v_actor then raise exception 'İçerik bulunamadı.' using errcode='42501'; end if;
  if p_solution is not null then
    select * into v_s from community_private.solutions where id=p_solution and question_id=p_question for update;
    if not found or v_s.author_id=v_actor then raise exception 'İçerik bulunamadı.' using errcode='42501'; end if;
  end if;
  if p_decision in ('verify','unverify') then
    if not v_mod.can_verify or p_solution is null or v_s.visibility<>'published' or v_q.visibility<>'published' then raise exception 'Akademik doğrulama yetkisi yok.' using errcode='42501'; end if;
    update community_private.solutions set verified=(p_decision='verify') where id=p_solution;
  elsif p_decision in ('published','hidden','rejected') and v_mod.can_review then
    if p_solution is null then
      if p_decision='published' and v_q.expects_media and not v_q.media_ready then raise exception 'Görsel henüz hazır değil.' using errcode='22023'; end if;
      if v_q.visibility='withdrawn' then raise exception 'Geri çekilen içerik açılamaz.' using errcode='42501'; end if;
      update community_private.questions set visibility=p_decision,published_at=case when p_decision='published' then coalesce(published_at,now()) else published_at end where id=p_question;
      if p_decision<>'published' then delete from community_private.accepted_solutions where question_id=p_question; end if;
    else
      if p_decision='published' and v_s.expects_media and not v_s.media_ready then raise exception 'Görsel henüz hazır değil.' using errcode='22023'; end if;
      if v_s.visibility='withdrawn' or (p_decision='published' and v_q.visibility<>'published') then raise exception 'İçerik yayınlanamaz.' using errcode='42501'; end if;
      update community_private.solutions set visibility=p_decision,verified=case when p_decision='published' then verified else false end where id=p_solution;
      if p_decision<>'published' then delete from community_private.accepted_solutions where question_id=p_question and solution_id=p_solution; end if;
    end if;
  else raise exception 'Moderasyon yetkisi yok.' using errcode='42501'; end if;
  insert into community_private.moderation_actions(actor_id,question_id,solution_id,decision,reason) values(v_actor,p_question,p_solution,p_decision,p_reason);
  return jsonb_build_object('status','ok');
end $$;

-- Dış API sarmalayıcıları çağıranın yetkisiyle çalışır. Yetkili işlevler yalnız özel şemadadır.
create or replace function public.community_read(p_kind text,p_id uuid default null,p_topic text default null,p_before timestamptz default null,p_before_id uuid default null,p_limit integer default 15)
returns jsonb language sql security invoker set search_path='' as $$ select community_private.read(p_kind,p_id,p_topic,p_before,p_before_id,p_limit); $$;
create or replace function public.community_write(p_action text,p_request uuid,p_payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select community_private.write(p_action,p_request,p_payload); $$;
create or replace function public.community_moderate(p_question uuid,p_solution uuid,p_decision text,p_reason text)
returns jsonb language sql security invoker set search_path='' as $$ select community_private.moderate(p_question,p_solution,p_decision,p_reason); $$;
revoke all on all functions in schema community_private from public, anon, authenticated;
revoke all on function public.community_read(text,uuid,text,timestamptz,uuid,integer), public.community_write(text,uuid,jsonb), public.community_moderate(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function community_private.read(text,uuid,text,timestamptz,uuid,integer), community_private.write(text,uuid,jsonb), community_private.moderate(uuid,uuid,text,text) to authenticated;
grant execute on function public.community_read(text,uuid,text,timestamptz,uuid,integer), public.community_write(text,uuid,jsonb), public.community_moderate(uuid,uuid,text,text) to authenticated;
commit;
