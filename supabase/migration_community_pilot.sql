-- Canlı pilotun katılım ve moderasyon sözleşmesi. Akademik tablolara yazmaz.
begin;

alter table community_private.control add column if not exists join_enabled boolean not null default false;
alter table community_private.control add column if not exists media_enabled boolean not null default false;
alter table community_private.members add column if not exists left_at timestamptz;
alter table community_private.members add column if not exists requested_at timestamptz not null default now();
alter table community_private.direct_messages add column if not exists hidden_at timestamptz;
alter table community_private.reports add column if not exists resolved_at timestamptz;
alter table community_private.message_reports add column if not exists resolved_at timestamptz;

create table if not exists community_private.membership_reviews (
  id uuid primary key default gen_random_uuid(), member_id uuid not null references community_private.members(account_id),
  moderator_id uuid not null references community_private.moderators(account_id), decision text not null check(decision in ('active','suspended')),
  consent_confirmed boolean not null, reason text not null check(char_length(btrim(reason)) between 1 and 1000), created_at timestamptz not null default now()
);
create table if not exists community_private.media (
  content_id uuid primary key, kind text not null check(kind in ('question','solution')), owner_id uuid not null references community_private.members(account_id),
  object_path text not null unique check(object_path ~ '^[0-9a-f-]{36}\.jpg$'), created_at timestamptz not null default now()
);
alter table community_private.membership_reviews enable row level security;
alter table community_private.media enable row level security;
revoke all on community_private.membership_reviews,community_private.media from public,anon,authenticated;

-- Sadece bu kovadaki yeniden kodlanmış görseller servis rolü tarafından yazılır.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('community-media','community-media',false,2000000,array['image/jpeg'])
on conflict(id) do nothing;
drop policy if exists community_media_no_direct_access on storage.objects;
create policy community_media_no_direct_access on storage.objects as restrictive for all to anon,authenticated
  using(bucket_id<>'community-media') with check(bucket_id<>'community-media');

create or replace function community_private.is_moderator(p_review boolean default false)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from community_private.moderators m join public.profiles p on p.id=m.account_id
    where m.account_id=auth.uid() and p.role='teacher' and (not p_review or m.can_review))
$$;

create or replace function community_private.pilot_status()
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); member community_private.members%rowtype; kind text; confirmed boolean; c community_private.control%rowtype;
begin
  select p.role,u.email_confirmed_at is not null into kind,confirmed from public.profiles p join auth.users u on u.id=p.id where p.id=actor;
  if kind is null or kind not in ('student','teacher') then raise exception 'Topluluk erişimi yok.' using errcode='42501'; end if;
  select * into c from community_private.control where singleton;
  select * into member from community_private.members where account_id=actor;
  return jsonb_build_object('role',kind,'moderator',community_private.is_moderator(true),'status',coalesce(member.admission,'unregistered'),
    'username',member.alias,'grade',member.grade,'leftAt',member.left_at,'emailConfirmed',confirmed,'joinEnabled',c.join_enabled,'readEnabled',c.read_enabled,
    'writeEnabled',c.write_enabled,'mediaEnabled',c.media_enabled,
    'socialEnabled',coalesce((select enabled from community_private.social_control where singleton),false));
end $$;

create or replace function community_private.assert_member(p_write boolean default false)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
  if actor is null or not exists(select 1 from community_private.control where singleton and read_enabled and (not p_write or write_enabled))
    or not exists(select 1 from community_private.members m join public.profiles p on p.id=m.account_id join auth.users u on u.id=m.account_id
      where m.account_id=actor and m.admission='active' and m.admitted_at is not null and m.left_at is null
      and m.rules_version='community-rules@1' and p.role='student' and u.email_confirmed_at is not null)
  then raise exception 'Topluluk erişimi yok.' using errcode='42501'; end if;
  return actor;
end $$;
create or replace function community_private.social_active(p_member uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from community_private.members m join public.profiles p on p.id=m.account_id join auth.users u on u.id=m.account_id
    where m.account_id=p_member and m.admission='active' and m.admitted_at is not null and m.left_at is null
    and m.rules_version='community-rules@1' and p.role='student' and u.email_confirmed_at is not null);
$$;
create or replace function community_private.visible_question(p_id uuid,p_actor uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from community_private.questions q where q.id=p_id and
    (q.author_id=p_actor or (q.visibility='published' and community_private.social_active(q.author_id) and not community_private.blocked(p_actor,q.author_id))));
$$;

create or replace function community_private.join_pilot(p_alias text,p_grade smallint,p_rules text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); requested_alias text:=lower(btrim(p_alias)); existing community_private.members%rowtype;
begin
  if not exists(select 1 from community_private.control where singleton and join_enabled)
     or not exists(select 1 from auth.users u join public.profiles p on p.id=u.id where u.id=actor and u.email_confirmed_at is not null and p.role='student')
  then raise exception 'Katılım şu anda kullanılamıyor.' using errcode='42501'; end if;
  if requested_alias is null or requested_alias !~ '^[a-z0-9_]{3,24}$' or requested_alias ~ '^[0-9_]+$' or requested_alias ~ '[0-9]{7}' or p_grade is null or p_grade not between 5 and 13 or p_rules is distinct from 'community-rules@1'
    then raise exception 'Katılım bilgilerini kontrol et.' using errcode='22023'; end if;
  select * into existing from community_private.members where account_id=actor;
  if found then
    if existing.left_at is not null then
      update community_private.members set alias=requested_alias,grade=p_grade,rules_version=p_rules,
        admission='pending',requested_at=now(),left_at=null where account_id=actor;
    end if;
    return community_private.pilot_status();
  end if;
  insert into community_private.members(account_id,alias,grade,rules_version) values(actor,requested_alias,p_grade,p_rules)
  on conflict(account_id) do nothing;
  return community_private.pilot_status();
end $$;

create or replace function community_private.leave_pilot()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  update community_private.members set admission='suspended',left_at=now() where account_id=auth.uid();
  update community_private.social_profiles set discoverable=false,achievement_visibility='private',study_visibility='private',compare_with_friends=false where account_id=auth.uid();
  return community_private.pilot_status();
end $$;

create or replace function community_private.review_member(p_alias text,p_decision text,p_reason text,p_consent boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare m community_private.members%rowtype;
begin
  if not community_private.is_moderator(true) then raise exception 'Moderasyon yetkisi yok.' using errcode='42501'; end if;
  if p_decision not in ('active','suspended') or p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000 or (p_decision='active' and p_consent is distinct from true) then
    raise exception 'İnceleme gerekçesi ve katılım onayı gerekli.' using errcode='22023'; end if;
  select * into m from community_private.members where lower(alias)=lower(btrim(p_alias)) for update;
  if not found or not exists(select 1 from public.profiles p join auth.users u on u.id=p.id where p.id=m.account_id and p.role='student' and u.email_confirmed_at is not null) then
    raise exception 'Öğrenci bulunamadı.' using errcode='42501'; end if;
  if p_decision='active' and m.left_at is not null then raise exception 'Öğrencinin yeniden katılım talebi gerekli.' using errcode='42501'; end if;
  update community_private.members set admission=p_decision,admitted_at=case when p_decision='active' then now() else admitted_at end where account_id=m.account_id;
  if p_decision='suspended' then
    update community_private.social_profiles set discoverable=false,achievement_visibility='private',study_visibility='private',compare_with_friends=false where account_id=m.account_id;
  end if;
  insert into community_private.membership_reviews(member_id,moderator_id,decision,consent_confirmed,reason)
    values(m.account_id,auth.uid(),p_decision,coalesce(p_consent,false),btrim(p_reason));
  return jsonb_build_object('status',p_decision);
end $$;

-- Metinleri düz metin olarak sunmadan önce doğrudan iletişim bilgilerini reddet.
create or replace function community_private.check_content()
returns trigger language plpgsql security definer set search_path='' as $$
declare content text;
begin
  if tg_table_name='direct_messages' then
    content:=new.content;
    if (select count(*) from community_private.direct_messages where sender_id=new.sender_id and created_at>now()-interval '24 hours')>=60 then
      raise exception 'Günlük mesaj sınırı doldu.' using errcode='22023'; end if;
  elsif tg_table_name='questions' then content:=new.body||' '||new.caption;
  else content:=new.body;
  end if;
  if content ~* '([[:alnum:]._%+\-]+@[[:alnum:].\-]+\.[[:alpha:]]{2,}|https?://|www\.|[0-9]([[:space:]()+.\-]*[0-9]){9,})' then
    raise exception 'Kişisel iletişim bilgisi ve dış bağlantı paylaşma.' using errcode='22023'; end if;
  return new;
end $$;
drop trigger if exists community_check_question on community_private.questions;
create trigger community_check_question before insert or update of body,caption on community_private.questions for each row execute function community_private.check_content();
drop trigger if exists community_check_solution on community_private.solutions;
create trigger community_check_solution before insert or update of body on community_private.solutions for each row execute function community_private.check_content();
drop trigger if exists community_check_message on community_private.direct_messages;
create trigger community_check_message before insert on community_private.direct_messages for each row execute function community_private.check_content();

-- Bildirim yalnız rapor edildiği içerik için yetkili moderatörün kuyruğuna gider.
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
      where (p_kind='content' and (q.visibility='pending' or exists(select 1 from community_private.reports where question_id=q.id and solution_id is null and resolved_at is null))) or (p_kind='published' and q.visibility='published')
      union all
      select q.id,s.id,s.body,''::text,m.alias,t.subject,t.name,s.visibility,s.expects_media,s.media_ready,s.created_at,q.body,q.media_ready,
        coalesce((select jsonb_agg(distinct reason) from community_private.reports where solution_id=s.id and resolved_at is null),'[]'),
        case when exists(select 1 from community_private.reports where solution_id=s.id and resolved_at is null) then 0 else 1 end
      from community_private.solutions s join community_private.questions q on q.id=s.question_id join community_private.members m on m.account_id=s.author_id join community_private.topics t on t.id=q.topic_id
      where (p_kind='content' and (s.visibility='pending' or exists(select 1 from community_private.reports where solution_id=s.id and resolved_at is null))) or (p_kind='published' and s.visibility='published' and q.visibility='published')
      order by priority,created_at limit 100
    ) r;
  else raise exception 'Geçersiz kuyruk.' using errcode='22023'; end if;
  return result;
end $$;

create or replace function community_private.review_content(p_question uuid,p_solution uuid,p_decision text,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  result:=community_private.moderate(p_question,p_solution,p_decision,p_reason);
  if p_decision in ('published','hidden','rejected') then
    update community_private.reports set resolved_at=now() where question_id=p_question and solution_id is not distinct from p_solution and resolved_at is null;
  end if;
  return result;
end $$;

create table if not exists community_private.message_review_actions (
  id uuid primary key default gen_random_uuid(), message_id uuid not null references community_private.direct_messages(id),
  moderator_id uuid not null references community_private.moderators(account_id), decision text not null check(decision in ('hidden','dismissed')),
  reason text not null check(char_length(btrim(reason)) between 1 and 1000),created_at timestamptz not null default now()
);
alter table community_private.message_review_actions enable row level security;
revoke all on community_private.message_review_actions from public,anon,authenticated;

create or replace function community_private.review_message(p_id uuid,p_decision text,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not community_private.is_moderator(true) then raise exception 'Moderasyon yetkisi yok.' using errcode='42501'; end if;
  if p_decision not in ('hidden','dismissed') or p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000 then raise exception 'İnceleme gerekçesi gerekli.' using errcode='22023'; end if;
  if not exists(select 1 from community_private.message_reports where message_id=p_id and resolved_at is null) then raise exception 'Bildirim bulunamadı.' using errcode='42501'; end if;
  if p_decision='hidden' then update community_private.direct_messages set hidden_at=now() where id=p_id; end if;
  update community_private.message_reports set resolved_at=now() where message_id=p_id and resolved_at is null;
  insert into community_private.message_review_actions(message_id,moderator_id,decision,reason) values(p_id,auth.uid(),p_decision,btrim(p_reason));
  return jsonb_build_object('status','ok');
end $$;

create or replace function community_private.catalog()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  perform community_private.assert_member(false);
  return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'subject',subject,'topic',name,'context',context) order by context,subject,name),'[]') from community_private.topics);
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
  return result;
end $$;

-- Görseller tarayıcıya nesne listesi vermeden, aynı içerik erişim denetimiyle açılır.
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
    if owner<>actor or state<>'pending' or not expected then raise exception 'Görsel yükleme yetkisi yok.' using errcode='42501'; end if;
  elsif not community_private.is_moderator(true) then
    perform community_private.assert_member(false);
    if not community_private.visible_question(q.id,actor) or
      (owner<>actor and (q.visibility<>'published' or state<>'published' or not community_private.social_active(owner) or community_private.blocked(actor,owner)))
      then raise exception 'Görsel erişimi yok.' using errcode='42501'; end if;
  end if;
  return jsonb_build_object('ready',ready,'path',(select object_path from community_private.media where content_id=mid));
end $$;

-- Sadece sunucudaki servis rolü yeniden kodlanmış nesneyi bekleyen kayda bağlayabilir.
create or replace function public.community_media_attach(p_actor uuid,p_question uuid,p_solution uuid,p_path text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid; state text; expected boolean; ready boolean; mid uuid; kind text;
begin
  if not exists(select 1 from community_private.control where singleton and read_enabled and write_enabled and media_enabled)
     or not community_private.social_active(p_actor) then raise exception 'Görsel yükleme kapalı.' using errcode='42501'; end if;
  if p_solution is null then
    select author_id,visibility,expects_media,media_ready,id into owner,state,expected,ready,mid from community_private.questions where id=p_question for update;
    kind:='question';
  else
    select author_id,visibility,expects_media,media_ready,id into owner,state,expected,ready,mid from community_private.solutions where id=p_solution and question_id=p_question for update;
    kind:='solution';
  end if;
  if owner is distinct from p_actor or state<>'pending' or not expected or ready then raise exception 'Görsel bağlanamadı.' using errcode='42501'; end if;
  if not exists(select 1 from storage.objects where bucket_id='community-media' and name=p_path) then raise exception 'Görsel bulunamadı.' using errcode='22023'; end if;
  insert into community_private.media(content_id,kind,owner_id,object_path) values(mid,kind,owner,p_path);
  if kind='question' then update community_private.questions set media_ready=true where id=mid; else update community_private.solutions set media_ready=true where id=mid; end if;
  return jsonb_build_object('ready',true);
end $$;
revoke all on function public.community_media_attach(uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.community_media_attach(uuid,uuid,uuid,text) to service_role;

create or replace function public.community_pilot_status() returns jsonb language sql security invoker set search_path='' as $$ select community_private.pilot_status() $$;
create or replace function public.community_join(p_alias text,p_grade smallint,p_rules text) returns jsonb language sql security invoker set search_path='' as $$ select community_private.join_pilot(p_alias,p_grade,p_rules) $$;
create or replace function public.community_leave() returns jsonb language sql security invoker set search_path='' as $$ select community_private.leave_pilot() $$;
create or replace function public.community_review_member(p_alias text,p_decision text,p_reason text,p_consent boolean) returns jsonb language sql security invoker set search_path='' as $$ select community_private.review_member(p_alias,p_decision,p_reason,p_consent) $$;
create or replace function public.community_review_queue(p_kind text) returns jsonb language sql security invoker set search_path='' as $$ select community_private.review_queue(p_kind) $$;
create or replace function public.community_review_content(p_question uuid,p_solution uuid,p_decision text,p_reason text) returns jsonb language sql security invoker set search_path='' as $$ select community_private.review_content(p_question,p_solution,p_decision,p_reason) $$;
create or replace function public.community_review_message(p_id uuid,p_decision text,p_reason text) returns jsonb language sql security invoker set search_path='' as $$ select community_private.review_message(p_id,p_decision,p_reason) $$;
create or replace function public.community_catalog() returns jsonb language sql security invoker set search_path='' as $$ select community_private.catalog() $$;
create or replace function public.community_own_summary() returns jsonb language sql security invoker set search_path='' as $$ select community_private.own_summary() $$;
create or replace function public.community_media_access(p_question uuid,p_solution uuid default null,p_upload boolean default false) returns jsonb language sql security invoker set search_path='' as $$ select community_private.media_access(p_question,p_solution,p_upload) $$;

revoke all on function community_private.is_moderator(boolean),community_private.check_content(),community_private.pilot_status(),community_private.join_pilot(text,smallint,text),community_private.leave_pilot(),community_private.review_member(text,text,text,boolean),community_private.review_queue(text),community_private.review_content(uuid,uuid,text,text),community_private.review_message(uuid,text,text),community_private.catalog(),community_private.own_summary(),community_private.media_access(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function community_private.pilot_status(),community_private.join_pilot(text,smallint,text),community_private.leave_pilot(),community_private.review_member(text,text,text,boolean),community_private.review_queue(text),community_private.review_content(uuid,uuid,text,text),community_private.review_message(uuid,text,text),community_private.catalog(),community_private.own_summary(),community_private.media_access(uuid,uuid,boolean) to authenticated;
revoke all on function public.community_pilot_status(),public.community_join(text,smallint,text),public.community_leave(),public.community_review_member(text,text,text,boolean),public.community_review_queue(text),public.community_review_content(uuid,uuid,text,text),public.community_review_message(uuid,text,text),public.community_catalog(),public.community_own_summary(),public.community_media_access(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.community_pilot_status(),public.community_join(text,smallint,text),public.community_leave(),public.community_review_member(text,text,text,boolean),public.community_review_queue(text),public.community_review_content(uuid,uuid,text,text),public.community_review_message(uuid,text,text),public.community_catalog(),public.community_own_summary(),public.community_media_access(uuid,uuid,boolean) to authenticated;
commit;

-- Akış filtreleri sunucuda uygulanır; popüler bölüm son yedi günün ilk sayfasıdır.
begin;
create or replace function community_private.feed(p_subject text,p_topic text,p_grade smallint,p_difficulty text,p_sort text,p_search text,p_before timestamptz,p_before_id uuid,p_limit integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false); result jsonb;
begin
  if p_limit not between 1 and 30 or p_sort not in ('newest','unsolved','popular') or (p_before is null)<>(p_before_id is null) or char_length(coalesce(p_search,''))>80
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
      and (p_sort<>'popular' or q.published_at>now()-interval '7 days')
      and (p_search is null or strpos(lower(q.body||' '||q.caption||' '||t.subject||' '||t.name),lower(btrim(p_search)))>0)
      and (p_before is null or (q.published_at,q.id)<(p_before,p_before_id))
    order by score desc,sort_at desc,q.id desc limit p_limit
  ) r;
  return result;
end $$;
alter table community_private.blocks add column if not exists block_id uuid not null default gen_random_uuid();
create unique index if not exists community_block_id on community_private.blocks(block_id);
create or replace function community_private.block_list()
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id',b.block_id,'label',case when b.profile_block then m.alias else 'Engellenen anonim öğrenci' end)),'[]')
    from community_private.blocks b join community_private.members m on m.account_id=b.blocked_id where b.blocker_id=actor);
end $$;
create or replace function community_private.unblock_id(p_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(true);
begin
  delete from community_private.blocks where block_id=p_id and blocker_id=actor;
  return jsonb_build_object('status','ok');
end $$;
create or replace function community_private.own_solutions()
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false);
begin
  return (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc),'[]') from (
    select s.id,s.question_id,s.body text,s.visibility status,s.expects_media,s.media_ready,s.created_at,
      case when community_private.visible_question(q.id,actor) then q.body else null end as question
    from community_private.solutions s join community_private.questions q on q.id=s.question_id
    where s.author_id=actor order by s.created_at desc limit 200) r);
end $$;
create or replace function community_private.withdraw_own_solution(p_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(true);
begin
  update community_private.solutions set visibility='withdrawn',verified=false where id=p_id and author_id=actor;
  if not found then raise exception 'Çözüm bulunamadı.' using errcode='42501'; end if;
  delete from community_private.accepted_solutions where solution_id=p_id;
  return jsonb_build_object('status','ok');
end $$;
-- Tekrarlayan raporlar yeni kuyruk satırı açmaz. Acil güvenlik raporu içeriği incelemeye kaldırır.
create or replace function community_private.check_report()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if exists(select 1 from community_private.reports where reporter_id=new.reporter_id and question_id=new.question_id
      and solution_id is not distinct from new.solution_id and resolved_at is null) then return null; end if;
  if (select count(*) from community_private.reports where reporter_id=new.reporter_id and created_at>now()-interval '24 hours')>=20 then
    raise exception 'Günlük bildirim sınırı doldu.' using errcode='22023'; end if;
  if new.reason in ('safety','privacy') then
    if new.solution_id is null then
      update community_private.questions set visibility='hidden' where id=new.question_id and visibility='published';
      delete from community_private.accepted_solutions where question_id=new.question_id;
    else
      update community_private.solutions set visibility='hidden',verified=false where id=new.solution_id and visibility='published';
      delete from community_private.accepted_solutions where solution_id=new.solution_id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists community_check_report on community_private.reports;
create trigger community_check_report before insert on community_private.reports for each row execute function community_private.check_report();

create or replace function public.community_feed(p_subject text default null,p_topic text default null,p_grade smallint default null,p_difficulty text default null,p_sort text default 'newest',p_search text default null,p_before timestamptz default null,p_before_id uuid default null,p_limit integer default 15)
returns jsonb language sql security invoker set search_path='' as $$ select community_private.feed(p_subject,p_topic,p_grade,p_difficulty,p_sort,p_search,p_before,p_before_id,p_limit) $$;
create or replace function public.community_block_list() returns jsonb language sql security invoker set search_path='' as $$ select community_private.block_list() $$;
create or replace function public.community_unblock_id(p_id uuid) returns jsonb language sql security invoker set search_path='' as $$ select community_private.unblock_id(p_id) $$;
create or replace function public.community_own_solutions() returns jsonb language sql security invoker set search_path='' as $$ select community_private.own_solutions() $$;
create or replace function public.community_withdraw_own_solution(p_id uuid) returns jsonb language sql security invoker set search_path='' as $$ select community_private.withdraw_own_solution(p_id) $$;
revoke all on function community_private.feed(text,text,smallint,text,text,text,timestamptz,uuid,integer),community_private.block_list(),community_private.unblock_id(uuid),community_private.own_solutions(),community_private.withdraw_own_solution(uuid),community_private.check_report() from public,anon,authenticated;
grant execute on function community_private.feed(text,text,smallint,text,text,text,timestamptz,uuid,integer),community_private.block_list(),community_private.unblock_id(uuid),community_private.own_solutions(),community_private.withdraw_own_solution(uuid) to authenticated;
revoke all on function public.community_feed(text,text,smallint,text,text,text,timestamptz,uuid,integer),public.community_block_list(),public.community_unblock_id(uuid),public.community_own_solutions(),public.community_withdraw_own_solution(uuid) from public,anon,authenticated;
grant execute on function public.community_feed(text,text,smallint,text,text,text,timestamptz,uuid,integer),public.community_block_list(),public.community_unblock_id(uuid),public.community_own_solutions(),public.community_withdraw_own_solution(uuid) to authenticated;
commit;

-- Kaynak: src/lib/learning/curriculumIdentityLedger.js (değişmez müfredat kimlikleri).
begin;
insert into community_private.topics(id,subject_id,context,subject,name) values
('drkoc:curriculum:topic:v1:t0001','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Çarpanlar ve Katlar'),
('drkoc:curriculum:topic:v1:t0002','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Üslü İfadeler'),
('drkoc:curriculum:topic:v1:t0003','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Kareköklü İfadeler'),
('drkoc:curriculum:topic:v1:t0004','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Veri Analizi'),
('drkoc:curriculum:topic:v1:t0005','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Olasılık'),
('drkoc:curriculum:topic:v1:t0006','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Cebirsel İfadeler ve Özdeşlikler'),
('drkoc:curriculum:topic:v1:t0007','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Doğrusal Denklemler'),
('drkoc:curriculum:topic:v1:t0008','drkoc:curriculum:subject:v1:s001','LGS','Matematik','Eşitsizlikler'),
('drkoc:curriculum:topic:v1:t0009','drkoc:curriculum:subject:v1:s002','LGS','Geometri','Üçgenler'),
('drkoc:curriculum:topic:v1:t0010','drkoc:curriculum:subject:v1:s002','LGS','Geometri','Eşlik ve Benzerlik'),
('drkoc:curriculum:topic:v1:t0011','drkoc:curriculum:subject:v1:s002','LGS','Geometri','Dönüşüm Geometrisi'),
('drkoc:curriculum:topic:v1:t0012','drkoc:curriculum:subject:v1:s002','LGS','Geometri','Geometrik Cisimler'),
('drkoc:curriculum:topic:v1:t0013','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Sözcükte Anlam'),
('drkoc:curriculum:topic:v1:t0014','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Cümlede Anlam'),
('drkoc:curriculum:topic:v1:t0015','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Paragrafta Anlam'),
('drkoc:curriculum:topic:v1:t0016','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Söz Sanatları'),
('drkoc:curriculum:topic:v1:t0017','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Fiilimsiler'),
('drkoc:curriculum:topic:v1:t0018','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Cümlenin Öğeleri'),
('drkoc:curriculum:topic:v1:t0019','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Fiilde Çatı'),
('drkoc:curriculum:topic:v1:t0020','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Yazım Kuralları'),
('drkoc:curriculum:topic:v1:t0021','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Noktalama İşaretleri'),
('drkoc:curriculum:topic:v1:t0022','drkoc:curriculum:subject:v1:s003','LGS','Türkçe','Metin Türleri'),
('drkoc:curriculum:topic:v1:t0023','drkoc:curriculum:subject:v1:s004','LGS','Fen Bilimleri','Mevsimler ve İklim'),
('drkoc:curriculum:topic:v1:t0024','drkoc:curriculum:subject:v1:s004','LGS','Fen Bilimleri','DNA ve Genetik Kod'),
('drkoc:curriculum:topic:v1:t0025','drkoc:curriculum:subject:v1:s004','LGS','Fen Bilimleri','Basınç'),
('drkoc:curriculum:topic:v1:t0026','drkoc:curriculum:subject:v1:s004','LGS','Fen Bilimleri','Madde ve Endüstri'),
('drkoc:curriculum:topic:v1:t0027','drkoc:curriculum:subject:v1:s004','LGS','Fen Bilimleri','Basit Makineler'),
('drkoc:curriculum:topic:v1:t0028','drkoc:curriculum:subject:v1:s004','LGS','Fen Bilimleri','Enerji Dönüşümleri ve Çevre Bilimi'),
('drkoc:curriculum:topic:v1:t0029','drkoc:curriculum:subject:v1:s004','LGS','Fen Bilimleri','Elektrik Yükleri ve Elektrik Enerjisi'),
('drkoc:curriculum:topic:v1:t0030','drkoc:curriculum:subject:v1:s005','LGS','T.C. İnkılap Tarihi ve Atatürkçülük','Bir Kahraman Doğuyor'),
('drkoc:curriculum:topic:v1:t0031','drkoc:curriculum:subject:v1:s005','LGS','T.C. İnkılap Tarihi ve Atatürkçülük','Milli Uyanış: Bağımsızlık Yolunda Atılan Adımlar'),
('drkoc:curriculum:topic:v1:t0032','drkoc:curriculum:subject:v1:s005','LGS','T.C. İnkılap Tarihi ve Atatürkçülük','Milli Bir Destan: Ya İstiklal Ya Ölüm'),
('drkoc:curriculum:topic:v1:t0033','drkoc:curriculum:subject:v1:s005','LGS','T.C. İnkılap Tarihi ve Atatürkçülük','Atatürkçülük ve Çağdaşlaşan Türkiye'),
('drkoc:curriculum:topic:v1:t0034','drkoc:curriculum:subject:v1:s005','LGS','T.C. İnkılap Tarihi ve Atatürkçülük','Demokratikleşme Çabaları'),
('drkoc:curriculum:topic:v1:t0035','drkoc:curriculum:subject:v1:s005','LGS','T.C. İnkılap Tarihi ve Atatürkçülük','Atatürk Dönemi Türk Dış Politikası'),
('drkoc:curriculum:topic:v1:t0036','drkoc:curriculum:subject:v1:s005','LGS','T.C. İnkılap Tarihi ve Atatürkçülük','Atatürk''ün Ölümü ve Sonrası'),
('drkoc:curriculum:topic:v1:t0037','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','Friendship'),
('drkoc:curriculum:topic:v1:t0038','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','Teen Life'),
('drkoc:curriculum:topic:v1:t0039','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','In the Kitchen'),
('drkoc:curriculum:topic:v1:t0040','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','On the Phone'),
('drkoc:curriculum:topic:v1:t0041','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','The Internet'),
('drkoc:curriculum:topic:v1:t0042','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','Adventures'),
('drkoc:curriculum:topic:v1:t0043','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','Tourism'),
('drkoc:curriculum:topic:v1:t0044','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','Chores'),
('drkoc:curriculum:topic:v1:t0045','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','Science'),
('drkoc:curriculum:topic:v1:t0046','drkoc:curriculum:subject:v1:s006','LGS','İngilizce','Natural Forces'),
('drkoc:curriculum:topic:v1:t0047','drkoc:curriculum:subject:v1:s007','LGS','Din Kültürü ve Ahlak Bilgisi','Kader İnancı'),
('drkoc:curriculum:topic:v1:t0048','drkoc:curriculum:subject:v1:s007','LGS','Din Kültürü ve Ahlak Bilgisi','Zekat ve Sadaka'),
('drkoc:curriculum:topic:v1:t0049','drkoc:curriculum:subject:v1:s007','LGS','Din Kültürü ve Ahlak Bilgisi','Din ve Hayat'),
('drkoc:curriculum:topic:v1:t0050','drkoc:curriculum:subject:v1:s007','LGS','Din Kültürü ve Ahlak Bilgisi','Hz. Muhammed''in Örnekliği'),
('drkoc:curriculum:topic:v1:t0051','drkoc:curriculum:subject:v1:s007','LGS','Din Kültürü ve Ahlak Bilgisi','Kur''an-ı Kerim ve Özellikleri'),
('drkoc:curriculum:topic:v1:t0052','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Temel Kavramlar'),
('drkoc:curriculum:topic:v1:t0053','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Sayı Basamakları'),
('drkoc:curriculum:topic:v1:t0054','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Bölme ve Bölünebilme'),
('drkoc:curriculum:topic:v1:t0055','drkoc:curriculum:subject:v1:s008','TYT','Matematik','OBEB - OKEK'),
('drkoc:curriculum:topic:v1:t0056','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Rasyonel Sayılar'),
('drkoc:curriculum:topic:v1:t0057','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Basit Eşitsizlikler'),
('drkoc:curriculum:topic:v1:t0058','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Mutlak Değer'),
('drkoc:curriculum:topic:v1:t0059','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Üslü Sayılar'),
('drkoc:curriculum:topic:v1:t0060','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Köklü Sayılar'),
('drkoc:curriculum:topic:v1:t0061','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Çarpanlara Ayırma'),
('drkoc:curriculum:topic:v1:t0062','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Oran - Orantı'),
('drkoc:curriculum:topic:v1:t0063','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Denklem Çözme'),
('drkoc:curriculum:topic:v1:t0064','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Problemler'),
('drkoc:curriculum:topic:v1:t0065','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Kümeler'),
('drkoc:curriculum:topic:v1:t0066','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Fonksiyonlar (Temel)'),
('drkoc:curriculum:topic:v1:t0067','drkoc:curriculum:subject:v1:s008','TYT','Matematik','Permütasyon - Kombinasyon - Olasılık'),
('drkoc:curriculum:topic:v1:t0068','drkoc:curriculum:subject:v1:s008','TYT','Matematik','İstatistik ve Veri Analizi'),
('drkoc:curriculum:topic:v1:t0069','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Temel Kavramlar ve Doğruda Açılar'),
('drkoc:curriculum:topic:v1:t0070','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Üçgende Açılar'),
('drkoc:curriculum:topic:v1:t0071','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Özel Üçgenler (Dik, İkizkenar, Eşkenar)'),
('drkoc:curriculum:topic:v1:t0072','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Üçgende Alan'),
('drkoc:curriculum:topic:v1:t0073','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Açıortay ve Kenarortay'),
('drkoc:curriculum:topic:v1:t0074','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Eşlik ve Benzerlik'),
('drkoc:curriculum:topic:v1:t0075','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Çokgenler'),
('drkoc:curriculum:topic:v1:t0076','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Çember ve Daire'),
('drkoc:curriculum:topic:v1:t0077','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Katı Cisimler'),
('drkoc:curriculum:topic:v1:t0078','drkoc:curriculum:subject:v1:s009','TYT','Geometri','Analitik Geometri (Nokta - Doğru)'),
('drkoc:curriculum:topic:v1:t0079','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Sözcükte Anlam'),
('drkoc:curriculum:topic:v1:t0080','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Cümlede Anlam'),
('drkoc:curriculum:topic:v1:t0081','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Paragrafta Anlam ve Yapı'),
('drkoc:curriculum:topic:v1:t0082','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Paragrafta Düşünceyi Geliştirme Yolları'),
('drkoc:curriculum:topic:v1:t0083','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Sözcük Türleri'),
('drkoc:curriculum:topic:v1:t0084','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Fiiller'),
('drkoc:curriculum:topic:v1:t0085','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Ses Bilgisi'),
('drkoc:curriculum:topic:v1:t0086','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Yapı Bilgisi'),
('drkoc:curriculum:topic:v1:t0087','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Tamlamalar'),
('drkoc:curriculum:topic:v1:t0088','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Fiilimsi'),
('drkoc:curriculum:topic:v1:t0089','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Cümlenin Öğeleri'),
('drkoc:curriculum:topic:v1:t0090','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Cümle Türleri'),
('drkoc:curriculum:topic:v1:t0091','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Anlatım Bozuklukları'),
('drkoc:curriculum:topic:v1:t0092','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Yazım Kuralları'),
('drkoc:curriculum:topic:v1:t0093','drkoc:curriculum:subject:v1:s010','TYT','Türkçe','Noktalama İşaretleri'),
('drkoc:curriculum:topic:v1:t0094','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Fizik Bilimine Giriş'),
('drkoc:curriculum:topic:v1:t0095','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Madde ve Özellikleri'),
('drkoc:curriculum:topic:v1:t0096','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Basınç'),
('drkoc:curriculum:topic:v1:t0097','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Sıvıların Kaldırma Kuvveti'),
('drkoc:curriculum:topic:v1:t0098','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Isı, Sıcaklık ve Genleşme'),
('drkoc:curriculum:topic:v1:t0099','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Hareket ve Kuvvet'),
('drkoc:curriculum:topic:v1:t0100','drkoc:curriculum:subject:v1:s011','TYT','Fizik','İş, Güç ve Enerji'),
('drkoc:curriculum:topic:v1:t0101','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Elektrostatik'),
('drkoc:curriculum:topic:v1:t0102','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Elektrik Devreleri'),
('drkoc:curriculum:topic:v1:t0103','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Manyetizma'),
('drkoc:curriculum:topic:v1:t0104','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Dalgalar'),
('drkoc:curriculum:topic:v1:t0105','drkoc:curriculum:subject:v1:s011','TYT','Fizik','Optik'),
('drkoc:curriculum:topic:v1:t0106','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Kimya Bilimi'),
('drkoc:curriculum:topic:v1:t0107','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Atom ve Periyodik Sistem'),
('drkoc:curriculum:topic:v1:t0108','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Kimyasal Türler Arası Etkileşimler'),
('drkoc:curriculum:topic:v1:t0109','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Maddenin Halleri'),
('drkoc:curriculum:topic:v1:t0110','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Doğa ve Kimya'),
('drkoc:curriculum:topic:v1:t0111','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Kimyanın Temel Kanunları'),
('drkoc:curriculum:topic:v1:t0112','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Mol Kavramı'),
('drkoc:curriculum:topic:v1:t0113','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Karışımlar'),
('drkoc:curriculum:topic:v1:t0114','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Asit, Baz ve Tuz'),
('drkoc:curriculum:topic:v1:t0115','drkoc:curriculum:subject:v1:s012','TYT','Kimya','Kimya Her Yerde'),
('drkoc:curriculum:topic:v1:t0116','drkoc:curriculum:subject:v1:s013','TYT','Biyoloji','Canlıların Ortak Özellikleri'),
('drkoc:curriculum:topic:v1:t0117','drkoc:curriculum:subject:v1:s013','TYT','Biyoloji','Canlıların Temel Bileşenleri'),
('drkoc:curriculum:topic:v1:t0118','drkoc:curriculum:subject:v1:s013','TYT','Biyoloji','Hücre'),
('drkoc:curriculum:topic:v1:t0119','drkoc:curriculum:subject:v1:s013','TYT','Biyoloji','Canlıların Sınıflandırılması'),
('drkoc:curriculum:topic:v1:t0120','drkoc:curriculum:subject:v1:s013','TYT','Biyoloji','Hücre Bölünmeleri'),
('drkoc:curriculum:topic:v1:t0121','drkoc:curriculum:subject:v1:s013','TYT','Biyoloji','Kalıtım'),
('drkoc:curriculum:topic:v1:t0122','drkoc:curriculum:subject:v1:s013','TYT','Biyoloji','Ekosistem Ekolojisi'),
('drkoc:curriculum:topic:v1:t0123','drkoc:curriculum:subject:v1:s014','TYT','Tarih','Tarih ve Zaman'),
('drkoc:curriculum:topic:v1:t0124','drkoc:curriculum:subject:v1:s014','TYT','Tarih','İnsanlığın İlk Dönemleri'),
('drkoc:curriculum:topic:v1:t0125','drkoc:curriculum:subject:v1:s014','TYT','Tarih','Ortaçağda Dünya'),
('drkoc:curriculum:topic:v1:t0126','drkoc:curriculum:subject:v1:s014','TYT','Tarih','İlk ve Orta Çağlarda Türk Dünyası'),
('drkoc:curriculum:topic:v1:t0127','drkoc:curriculum:subject:v1:s014','TYT','Tarih','İslam Medeniyeti ve Türkler'),
('drkoc:curriculum:topic:v1:t0128','drkoc:curriculum:subject:v1:s014','TYT','Tarih','Türk-İslam Devletleri'),
('drkoc:curriculum:topic:v1:t0129','drkoc:curriculum:subject:v1:s014','TYT','Tarih','Beylikten Devlete Osmanlı'),
('drkoc:curriculum:topic:v1:t0130','drkoc:curriculum:subject:v1:s014','TYT','Tarih','Dünya Gücü Osmanlı'),
('drkoc:curriculum:topic:v1:t0131','drkoc:curriculum:subject:v1:s014','TYT','Tarih','Arayış Yılları'),
('drkoc:curriculum:topic:v1:t0132','drkoc:curriculum:subject:v1:s014','TYT','Tarih','Devrimler Çağında Değişen Devlet-Toplum İlişkileri'),
('drkoc:curriculum:topic:v1:t0133','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Doğa ve İnsan'),
('drkoc:curriculum:topic:v1:t0134','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Dünya''nın Şekli ve Hareketleri'),
('drkoc:curriculum:topic:v1:t0135','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Coğrafi Konum'),
('drkoc:curriculum:topic:v1:t0136','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Harita Bilgisi'),
('drkoc:curriculum:topic:v1:t0137','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Atmosfer ve İklim'),
('drkoc:curriculum:topic:v1:t0138','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Yerin Şekillenmesi (İç ve Dış Kuvvetler)'),
('drkoc:curriculum:topic:v1:t0139','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Su, Toprak ve Bitkiler'),
('drkoc:curriculum:topic:v1:t0140','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Nüfus'),
('drkoc:curriculum:topic:v1:t0141','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Yerleşme'),
('drkoc:curriculum:topic:v1:t0142','drkoc:curriculum:subject:v1:s015','TYT','Coğrafya','Ekonomik Faaliyetler'),
('drkoc:curriculum:topic:v1:t0143','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Felsefenin Konusu'),
('drkoc:curriculum:topic:v1:t0144','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Felsefi Düşüncenin Özellikleri'),
('drkoc:curriculum:topic:v1:t0145','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Bilgi Felsefesi'),
('drkoc:curriculum:topic:v1:t0146','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Varlık Felsefesi'),
('drkoc:curriculum:topic:v1:t0147','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Ahlak Felsefesi'),
('drkoc:curriculum:topic:v1:t0148','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Sanat Felsefesi'),
('drkoc:curriculum:topic:v1:t0149','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Din Felsefesi'),
('drkoc:curriculum:topic:v1:t0150','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Siyaset Felsefesi'),
('drkoc:curriculum:topic:v1:t0151','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Bilim Felsefesi'),
('drkoc:curriculum:topic:v1:t0152','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Felsefi Akımlar'),
('drkoc:curriculum:topic:v1:t0153','drkoc:curriculum:subject:v1:s016','TYT','Felsefe','Temel Filozof-Görüş İlişkileri'),
('drkoc:curriculum:topic:v1:t0154','drkoc:curriculum:subject:v1:s017','TYT','Din Kültürü ve Ahlak Bilgisi','Bilgi ve İnanç'),
('drkoc:curriculum:topic:v1:t0155','drkoc:curriculum:subject:v1:s017','TYT','Din Kültürü ve Ahlak Bilgisi','İslam ve İbadet'),
('drkoc:curriculum:topic:v1:t0156','drkoc:curriculum:subject:v1:s017','TYT','Din Kültürü ve Ahlak Bilgisi','Gençlik ve Değerler'),
('drkoc:curriculum:topic:v1:t0157','drkoc:curriculum:subject:v1:s017','TYT','Din Kültürü ve Ahlak Bilgisi','Din ve Hayat'),
('drkoc:curriculum:topic:v1:t0158','drkoc:curriculum:subject:v1:s017','TYT','Din Kültürü ve Ahlak Bilgisi','Ahlaki Tutum ve Davranışlar'),
('drkoc:curriculum:topic:v1:t0159','drkoc:curriculum:subject:v1:s017','TYT','Din Kültürü ve Ahlak Bilgisi','Din, Kültür ve Sanat'),
('drkoc:curriculum:topic:v1:t0160','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Fonksiyonlar (İleri)'),
('drkoc:curriculum:topic:v1:t0161','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Polinomlar'),
('drkoc:curriculum:topic:v1:t0162','drkoc:curriculum:subject:v1:s018','AYT','Matematik','İkinci Dereceden Denklemler'),
('drkoc:curriculum:topic:v1:t0163','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Karmaşık Sayılar'),
('drkoc:curriculum:topic:v1:t0164','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Eşitsizlikler (İleri)'),
('drkoc:curriculum:topic:v1:t0165','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Parabol'),
('drkoc:curriculum:topic:v1:t0166','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Trigonometri'),
('drkoc:curriculum:topic:v1:t0167','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Logaritma'),
('drkoc:curriculum:topic:v1:t0168','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Diziler'),
('drkoc:curriculum:topic:v1:t0169','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Limit ve Süreklilik'),
('drkoc:curriculum:topic:v1:t0170','drkoc:curriculum:subject:v1:s018','AYT','Matematik','Türev'),
('drkoc:curriculum:topic:v1:t0171','drkoc:curriculum:subject:v1:s018','AYT','Matematik','İntegral'),
('drkoc:curriculum:topic:v1:t0172','drkoc:curriculum:subject:v1:s019','AYT','Geometri','Üçgende Trigonometri'),
('drkoc:curriculum:topic:v1:t0173','drkoc:curriculum:subject:v1:s019','AYT','Geometri','Çemberde Açı ve Uzunluk'),
('drkoc:curriculum:topic:v1:t0174','drkoc:curriculum:subject:v1:s019','AYT','Geometri','Analitik Geometri (Doğru - Çember)'),
('drkoc:curriculum:topic:v1:t0175','drkoc:curriculum:subject:v1:s019','AYT','Geometri','Vektörler'),
('drkoc:curriculum:topic:v1:t0176','drkoc:curriculum:subject:v1:s019','AYT','Geometri','Uzay Geometri (Katı Cisimler İleri)'),
('drkoc:curriculum:topic:v1:t0177','drkoc:curriculum:subject:v1:s019','AYT','Geometri','Dönüşümler'),
('drkoc:curriculum:topic:v1:t0178','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Anlam Bilgisi'),
('drkoc:curriculum:topic:v1:t0179','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Söz Sanatları'),
('drkoc:curriculum:topic:v1:t0180','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Şiir Bilgisi'),
('drkoc:curriculum:topic:v1:t0181','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Edebi Akımlar'),
('drkoc:curriculum:topic:v1:t0182','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','İslamiyet Öncesi Türk Edebiyatı'),
('drkoc:curriculum:topic:v1:t0183','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Halk Edebiyatı'),
('drkoc:curriculum:topic:v1:t0184','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Divan Edebiyatı'),
('drkoc:curriculum:topic:v1:t0185','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Tanzimat Edebiyatı'),
('drkoc:curriculum:topic:v1:t0186','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Servet-i Fünun ve Fecr-i Ati'),
('drkoc:curriculum:topic:v1:t0187','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Milli Edebiyat'),
('drkoc:curriculum:topic:v1:t0188','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Cumhuriyet Dönemi Türk Edebiyatı'),
('drkoc:curriculum:topic:v1:t0189','drkoc:curriculum:subject:v1:s020','AYT','Edebiyat','Dünya Edebiyatı'),
('drkoc:curriculum:topic:v1:t0190','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Vektörler'),
('drkoc:curriculum:topic:v1:t0191','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Bağıl Hareket'),
('drkoc:curriculum:topic:v1:t0192','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Bir Boyutta Sabit İvmeli Hareket'),
('drkoc:curriculum:topic:v1:t0193','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Newton''un Hareket Yasaları'),
('drkoc:curriculum:topic:v1:t0194','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Atışlar'),
('drkoc:curriculum:topic:v1:t0195','drkoc:curriculum:subject:v1:s021','AYT','Fizik','İş, Güç ve Enerji'),
('drkoc:curriculum:topic:v1:t0196','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Çembersel Hareket'),
('drkoc:curriculum:topic:v1:t0197','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Kütle Çekim ve Kepler Yasaları'),
('drkoc:curriculum:topic:v1:t0198','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Basit Harmonik Hareket'),
('drkoc:curriculum:topic:v1:t0199','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Dalga Mekaniği'),
('drkoc:curriculum:topic:v1:t0200','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Elektrik Alan ve Potansiyel'),
('drkoc:curriculum:topic:v1:t0201','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Manyetik Alan'),
('drkoc:curriculum:topic:v1:t0202','drkoc:curriculum:subject:v1:s021','AYT','Fizik','İndüksiyon'),
('drkoc:curriculum:topic:v1:t0203','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Alternatif Akım'),
('drkoc:curriculum:topic:v1:t0204','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Atom Fiziğine Giriş ve Radyoaktivite'),
('drkoc:curriculum:topic:v1:t0205','drkoc:curriculum:subject:v1:s021','AYT','Fizik','Modern Fizik'),
('drkoc:curriculum:topic:v1:t0206','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Kimya Bilimi'),
('drkoc:curriculum:topic:v1:t0207','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Atom ve Periyodik Sistem'),
('drkoc:curriculum:topic:v1:t0208','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Gazlar'),
('drkoc:curriculum:topic:v1:t0209','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Sıvı Çözeltiler ve Çözünürlük'),
('drkoc:curriculum:topic:v1:t0210','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Kimyasal Tepkimelerde Enerji'),
('drkoc:curriculum:topic:v1:t0211','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Kimyasal Tepkimelerde Hız'),
('drkoc:curriculum:topic:v1:t0212','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Kimyasal Tepkimelerde Denge'),
('drkoc:curriculum:topic:v1:t0213','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Asit-Baz Dengesi'),
('drkoc:curriculum:topic:v1:t0214','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Çözünürlük Dengesi'),
('drkoc:curriculum:topic:v1:t0215','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Elektrokimya'),
('drkoc:curriculum:topic:v1:t0216','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Karbon Kimyasına Giriş'),
('drkoc:curriculum:topic:v1:t0217','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Organik Kimya'),
('drkoc:curriculum:topic:v1:t0218','drkoc:curriculum:subject:v1:s022','AYT','Kimya','Enerji Kaynakları ve Bilimsel Gelişmeler'),
('drkoc:curriculum:topic:v1:t0219','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Sinir Sistemi'),
('drkoc:curriculum:topic:v1:t0220','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Endokrin Sistem ve Hormonlar'),
('drkoc:curriculum:topic:v1:t0221','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Duyu Organları'),
('drkoc:curriculum:topic:v1:t0222','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Destek ve Hareket Sistemi'),
('drkoc:curriculum:topic:v1:t0223','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Sindirim Sistemi'),
('drkoc:curriculum:topic:v1:t0224','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Dolaşım ve Bağışıklık Sistemi'),
('drkoc:curriculum:topic:v1:t0225','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Solunum Sistemi'),
('drkoc:curriculum:topic:v1:t0226','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Üriner Sistem'),
('drkoc:curriculum:topic:v1:t0227','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Üreme Sistemi ve Embriyonik Gelişim'),
('drkoc:curriculum:topic:v1:t0228','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Genden Proteine'),
('drkoc:curriculum:topic:v1:t0229','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Komünite ve Popülasyon Ekolojisi'),
('drkoc:curriculum:topic:v1:t0230','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Canlılarda Enerji Dönüşümleri (Fotosentez - Kemosentez)'),
('drkoc:curriculum:topic:v1:t0231','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Bitki Biyolojisi'),
('drkoc:curriculum:topic:v1:t0232','drkoc:curriculum:subject:v1:s023','AYT','Biyoloji','Canlılar ve Çevre'),
('drkoc:curriculum:topic:v1:t0233','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Türk-İslam Devletlerinde Toplum ve Ekonomi'),
('drkoc:curriculum:topic:v1:t0234','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Türkiye Tarihi (11-13. Yüzyıl)'),
('drkoc:curriculum:topic:v1:t0235','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Beylikten Devlete Osmanlı Medeniyeti'),
('drkoc:curriculum:topic:v1:t0236','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Dünya Gücü Osmanlı Devleti'),
('drkoc:curriculum:topic:v1:t0237','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Değişen Dünya Dengeleri Karşısında Osmanlı Siyaseti'),
('drkoc:curriculum:topic:v1:t0238','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Uluslararası İlişkilerde Denge Stratejisi'),
('drkoc:curriculum:topic:v1:t0239','drkoc:curriculum:subject:v1:s024','AYT','Tarih','XX. Yüzyıl Başlarında Osmanlı Devleti ve Dünya'),
('drkoc:curriculum:topic:v1:t0240','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Milli Mücadele'),
('drkoc:curriculum:topic:v1:t0241','drkoc:curriculum:subject:v1:s024','AYT','Tarih','Atatürkçülük ve Türk İnkılabı'),
('drkoc:curriculum:topic:v1:t0242','drkoc:curriculum:subject:v1:s024','AYT','Tarih','İki Savaş Arası Dönemde Türkiye ve Dünya'),
('drkoc:curriculum:topic:v1:t0243','drkoc:curriculum:subject:v1:s024','AYT','Tarih','II. Dünya Savaşı Sonrası Dünya ve Türkiye'),
('drkoc:curriculum:topic:v1:t0244','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Ekosistem'),
('drkoc:curriculum:topic:v1:t0245','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Biyoçeşitlilik'),
('drkoc:curriculum:topic:v1:t0246','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Nüfus Politikaları'),
('drkoc:curriculum:topic:v1:t0247','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Şehirler ve Etki Alanı'),
('drkoc:curriculum:topic:v1:t0248','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Türkiye Ekonomisi'),
('drkoc:curriculum:topic:v1:t0249','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Türkiye''de Tarım, Sanayi ve Ticaret'),
('drkoc:curriculum:topic:v1:t0250','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Bölgeler ve Ülkeler'),
('drkoc:curriculum:topic:v1:t0251','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Küresel Ortam: Bölgeler ve Ülkeler'),
('drkoc:curriculum:topic:v1:t0252','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Doğal Afetler'),
('drkoc:curriculum:topic:v1:t0253','drkoc:curriculum:subject:v1:s025','AYT','Coğrafya','Çevre ve Toplum'),
('drkoc:curriculum:topic:v1:t0254','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Felsefeyle Tanışma'),
('drkoc:curriculum:topic:v1:t0255','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Bilgi Felsefesi'),
('drkoc:curriculum:topic:v1:t0256','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Bilim Felsefesi'),
('drkoc:curriculum:topic:v1:t0257','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Ahlak Felsefesi'),
('drkoc:curriculum:topic:v1:t0258','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Din, Sanat ve Siyaset Felsefesi'),
('drkoc:curriculum:topic:v1:t0259','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Psikoloji Bilimini Tanıma'),
('drkoc:curriculum:topic:v1:t0260','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Psikolojinin Temel Süreçleri'),
('drkoc:curriculum:topic:v1:t0261','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Öğrenme, Bellek, Düşünme'),
('drkoc:curriculum:topic:v1:t0262','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Ruh Sağlığının Temelleri'),
('drkoc:curriculum:topic:v1:t0263','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Sosyolojiye Giriş'),
('drkoc:curriculum:topic:v1:t0264','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Birey ve Toplum'),
('drkoc:curriculum:topic:v1:t0265','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Toplumsal Yapı'),
('drkoc:curriculum:topic:v1:t0266','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Toplumsal Değişme ve Gelişme'),
('drkoc:curriculum:topic:v1:t0267','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Mantığa Giriş'),
('drkoc:curriculum:topic:v1:t0268','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Klasik Mantık'),
('drkoc:curriculum:topic:v1:t0269','drkoc:curriculum:subject:v1:s026','AYT','Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)','Mantık ve Dil'),
('drkoc:curriculum:topic:v1:t0270','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','İnanç'),
('drkoc:curriculum:topic:v1:t0271','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','İbadet'),
('drkoc:curriculum:topic:v1:t0272','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','Gençlik, Din ve Değerler'),
('drkoc:curriculum:topic:v1:t0273','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','İslam Düşüncesinde Yorumlar'),
('drkoc:curriculum:topic:v1:t0274','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','Hint ve Çin Dinleri'),
('drkoc:curriculum:topic:v1:t0275','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','Yahudilik ve Hristiyanlık'),
('drkoc:curriculum:topic:v1:t0276','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','Güncel Dini Meseleler'),
('drkoc:curriculum:topic:v1:t0277','drkoc:curriculum:subject:v1:s027','AYT','Din Kültürü ve Ahlak Bilgisi','Hukuki ve Ahlaki Boyutuyla Aile'),
('drkoc:curriculum:topic:v1:t0278','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Temel Kavramlar'),
('drkoc:curriculum:topic:v1:t0279','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Sayı Basamakları'),
('drkoc:curriculum:topic:v1:t0280','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Bölme ve Bölünebilme'),
('drkoc:curriculum:topic:v1:t0281','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','OBEB - OKEK'),
('drkoc:curriculum:topic:v1:t0282','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Rasyonel Sayılar'),
('drkoc:curriculum:topic:v1:t0283','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Basit Eşitsizlikler'),
('drkoc:curriculum:topic:v1:t0284','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Mutlak Değer'),
('drkoc:curriculum:topic:v1:t0285','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Üslü - Köklü Sayılar'),
('drkoc:curriculum:topic:v1:t0286','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Çarpanlara Ayırma'),
('drkoc:curriculum:topic:v1:t0287','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Oran - Orantı'),
('drkoc:curriculum:topic:v1:t0288','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Problemler'),
('drkoc:curriculum:topic:v1:t0289','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Kümeler'),
('drkoc:curriculum:topic:v1:t0290','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','Permütasyon - Kombinasyon - Olasılık'),
('drkoc:curriculum:topic:v1:t0291','drkoc:curriculum:subject:v1:s028','KPSS','Matematik','İstatistik ve Grafik Yorumlama'),
('drkoc:curriculum:topic:v1:t0292','drkoc:curriculum:subject:v1:s029','KPSS','Geometri','Temel Kavramlar'),
('drkoc:curriculum:topic:v1:t0293','drkoc:curriculum:subject:v1:s029','KPSS','Geometri','Üçgenler'),
('drkoc:curriculum:topic:v1:t0294','drkoc:curriculum:subject:v1:s029','KPSS','Geometri','Çokgenler'),
('drkoc:curriculum:topic:v1:t0295','drkoc:curriculum:subject:v1:s029','KPSS','Geometri','Çember ve Daire'),
('drkoc:curriculum:topic:v1:t0296','drkoc:curriculum:subject:v1:s029','KPSS','Geometri','Analitik Geometri (Temel)'),
('drkoc:curriculum:topic:v1:t0297','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Sözcükte Anlam'),
('drkoc:curriculum:topic:v1:t0298','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Cümlede Anlam'),
('drkoc:curriculum:topic:v1:t0299','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Paragraf'),
('drkoc:curriculum:topic:v1:t0300','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Ses Bilgisi'),
('drkoc:curriculum:topic:v1:t0301','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Yapı Bilgisi'),
('drkoc:curriculum:topic:v1:t0302','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Cümlenin Öğeleri'),
('drkoc:curriculum:topic:v1:t0303','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Anlatım Bozuklukları'),
('drkoc:curriculum:topic:v1:t0304','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Yazım Kuralları'),
('drkoc:curriculum:topic:v1:t0305','drkoc:curriculum:subject:v1:s030','KPSS','Türkçe','Noktalama İşaretleri'),
('drkoc:curriculum:topic:v1:t0306','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','İlk ve Orta Çağlarda Türk Tarihi'),
('drkoc:curriculum:topic:v1:t0307','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','İslamiyet ve Türkler'),
('drkoc:curriculum:topic:v1:t0308','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','Türkiye Selçuklu Devleti'),
('drkoc:curriculum:topic:v1:t0309','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','Osmanlı Kuruluş ve Yükseliş Dönemi'),
('drkoc:curriculum:topic:v1:t0310','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','Osmanlı Duraklama ve Gerileme Dönemi'),
('drkoc:curriculum:topic:v1:t0311','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','XX. Yüzyılda Osmanlı Devleti'),
('drkoc:curriculum:topic:v1:t0312','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','Milli Mücadele Dönemi'),
('drkoc:curriculum:topic:v1:t0313','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','Atatürk İlke ve İnkılapları'),
('drkoc:curriculum:topic:v1:t0314','drkoc:curriculum:subject:v1:s031','KPSS','Tarih','Atatürk Sonrası Türkiye ve Dünya'),
('drkoc:curriculum:topic:v1:t0315','drkoc:curriculum:subject:v1:s032','KPSS','Coğrafya','Türkiye''nin Yer Şekilleri'),
('drkoc:curriculum:topic:v1:t0316','drkoc:curriculum:subject:v1:s032','KPSS','Coğrafya','İklim ve Bitki Örtüsü'),
('drkoc:curriculum:topic:v1:t0317','drkoc:curriculum:subject:v1:s032','KPSS','Coğrafya','Nüfus ve Yerleşme'),
('drkoc:curriculum:topic:v1:t0318','drkoc:curriculum:subject:v1:s032','KPSS','Coğrafya','Tarım, Hayvancılık ve Ormancılık'),
('drkoc:curriculum:topic:v1:t0319','drkoc:curriculum:subject:v1:s032','KPSS','Coğrafya','Sanayi, Ulaşım ve Ticaret'),
('drkoc:curriculum:topic:v1:t0320','drkoc:curriculum:subject:v1:s032','KPSS','Coğrafya','Bölgeler'),
('drkoc:curriculum:topic:v1:t0321','drkoc:curriculum:subject:v1:s032','KPSS','Coğrafya','Türkiye''nin Jeopolitik Konumu'),
('drkoc:curriculum:topic:v1:t0322','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Hukukun Temel Kavramları'),
('drkoc:curriculum:topic:v1:t0323','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Devlet Şekilleri ve Yönetim Biçimleri'),
('drkoc:curriculum:topic:v1:t0324','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Anayasa Hukukuna Giriş ve Türk Anayasa Tarihi'),
('drkoc:curriculum:topic:v1:t0325','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Temel Hak ve Ödevler'),
('drkoc:curriculum:topic:v1:t0326','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Yasama'),
('drkoc:curriculum:topic:v1:t0327','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Yürütme (Cumhurbaşkanı)'),
('drkoc:curriculum:topic:v1:t0328','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Yargı'),
('drkoc:curriculum:topic:v1:t0329','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','İdare Hukukuna Giriş ve Türk İdari Teşkilatı'),
('drkoc:curriculum:topic:v1:t0330','drkoc:curriculum:subject:v1:s033','KPSS','Vatandaşlık','Uluslararası Kuruluşlar')
on conflict(id) do nothing;
commit;
