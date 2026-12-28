-- Ürün sahibinin geçici üyelik kararı: e-posta ve kuralları doğrulanan öğrenci
-- kendi katılım işlemiyle hemen etkinleşir. Toplu öğrenci güncellemesi yapılmaz.
-- Geri dönüş: control.automatic_admission=false (yeni katılımlar yeniden incelemeye gider).
begin;

alter table community_private.control add column if not exists automatic_admission boolean not null default true;

-- Önceden yönetim tarafından duraklatılan hesap otomatik katılımla yaptırımı aşamaz.
create or replace function community_private.has_membership_suspension(p_member uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce((select decision='suspended' from community_private.membership_reviews
    where member_id=p_member order by created_at desc,(decision='suspended') desc limit 1),false);
$$;
revoke all on function community_private.has_membership_suspension(uuid) from public,anon,authenticated;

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
    'automaticAdmission',c.automatic_admission,'moderationRequired',community_private.has_membership_suspension(actor),
    'socialEnabled',coalesce((select enabled from community_private.social_control where singleton),false));
end $$;

create or replace function community_private.join_pilot(p_alias text,p_grade smallint,p_rules text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); requested_alias text:=lower(btrim(p_alias)); existing community_private.members%rowtype; auto_join boolean;
begin
  select automatic_admission into auto_join from community_private.control where singleton and join_enabled;
  if not found or not exists(select 1 from auth.users u join public.profiles p on p.id=u.id where u.id=actor and u.email_confirmed_at is not null and p.role='student')
  then raise exception 'Katılım şu anda kullanılamıyor.' using errcode='42501'; end if;
  if requested_alias is null or requested_alias !~ '^[a-z0-9_]{3,24}$' or requested_alias ~ '^[0-9_]+$' or requested_alias ~ '[0-9]{7}' or p_grade is null or p_grade not between 5 and 13 or p_rules is distinct from 'community-rules@1'
    then raise exception 'Katılım bilgilerini kontrol et.' using errcode='22023'; end if;

  select * into existing from community_private.members where account_id=actor for update;
  if not found then
    insert into community_private.members(account_id,alias,grade,rules_version) values(actor,requested_alias,p_grade,p_rules)
    on conflict(account_id) do nothing;
    select * into existing from community_private.members where account_id=actor for update;
  end if;
  if existing.left_at is not null then
    update community_private.members set alias=requested_alias,grade=p_grade,rules_version=p_rules,
      admission='pending',requested_at=now(),left_at=null where account_id=actor;
  end if;
  if auto_join and (existing.admission='pending' or existing.left_at is not null)
      and not community_private.has_membership_suspension(actor) then
    update community_private.members set admission='active',admitted_at=now(),rules_version=p_rules
    where account_id=actor;
  end if;
  return community_private.pilot_status();
end $$;

create or replace function community_private.leave_pilot()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  -- Askıya alınmış hesap kendini gönüllü ayrılmış durumuna geçiremez.
  update community_private.members set admission='suspended',left_at=now()
    where account_id=auth.uid() and admission in ('active','pending') and left_at is null;
  if found then
    update community_private.social_profiles set discoverable=false,achievement_visibility='private',study_visibility='private',compare_with_friends=false where account_id=auth.uid();
  end if;
  return community_private.pilot_status();
end $$;
commit;
