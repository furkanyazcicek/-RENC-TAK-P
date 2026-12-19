-- Önkoşul: migration_critical_data_security.sql uygulanmış olmalı.
-- Kovanın mevcut herkese açık durumunu değiştirmeden imzalı okuma yetkilerini
-- hazırlar. Nesneleri, kayıtlı adresleri veya öğrenci kayıtlarını düzenlemez.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '45s';

-- Storage istemcisinin ürettiği kalıcı adresleri URL kodlamasıyla karşılaştır.
-- Sadece DRKOÇ'un bu projedeki depolama adresi kabul edilir.
create or replace function drkoc_security.matches_question_media(p_reference text, p_name text)
returns boolean language sql immutable set search_path = '' as $fn$
  select coalesce(p_reference is not null and p_name is not null and
    pg_catalog.split_part(p_reference, '?', 1) in (
      'https://aazadigklxnvbtwrtszj.supabase.co/storage/v1/object/public/question-images/' || p_name,
      'https://aazadigklxnvbtwrtszj.supabase.co/storage/v1/object/sign/question-images/' || p_name,
      'https://aazadigklxnvbtwrtszj.supabase.co/storage/v1/object/public/question-images/' || encoded.path,
      'https://aazadigklxnvbtwrtszj.supabase.co/storage/v1/object/sign/question-images/' || encoded.path
    ), false)
  from (
    select pg_catalog.string_agg(case
      when chr(b.byte) ~ '^[a-zA-Z0-9_.~!$&''()*+,;=:@/-]$' then chr(b.byte)
      else '%' || upper(lpad(to_hex(b.byte), 2, '0')) end, '' order by i) as path
    from pg_catalog.generate_series(0, pg_catalog.octet_length(pg_catalog.convert_to(p_name, 'UTF8')) - 1) as g(i)
    cross join lateral (select pg_catalog.get_byte(pg_catalog.convert_to(p_name, 'UTF8'), i) as byte) b
  ) encoded;
$fn$;
revoke all on function drkoc_security.matches_question_media(text,text) from public,anon,authenticated;

create or replace function drkoc_security.can_read_legacy_question_media(p_name text, p_owner text)
returns boolean language plpgsql stable security definer set search_path = '' as $fn$
declare
  v_actor uuid := auth.uid();
  v_folder text[] := storage.foldername(p_name);
  v_source_teacher uuid;
begin
  if v_actor is null then return false; end if;

  -- AI soru fotoğrafı hiçbir ders veya başka kişinin kaydı üzerinden paylaşılamaz.
  if v_folder[1] = 'ai-solve' then
    return v_folder[2] = v_actor::text and (p_owner is null or p_owner = v_actor::text);
  end if;

  if v_folder[1] = 'canli-ders' then
    -- Kaynak dersin öğretmeni kendi yüklemesini yeniden kullanabilir. Bir
    -- öğrencinin erişimi, AYNI öğretmenin gerçekten paylaştığı materyal veya
    -- kaydedilmiş ortak tahta nesnesi ile sınırlıdır (başka dersin yolunu
    -- materyale elle yazmak yeni yetki vermez).
    select s.teacher_id into v_source_teacher from public.lesson_sessions s
    where s.id::text = v_folder[2] and (p_owner is null or p_owner = s.teacher_id::text);
    if v_source_teacher is null then return false; end if;
    if v_source_teacher = v_actor then return true; end if;
    return exists (
      select 1 from public.lesson_materials m join public.lesson_sessions s on s.id=m.lesson_session_id
      where s.teacher_id = v_source_teacher and s.student_id = v_actor and m.visible_to_student
        and (drkoc_security.matches_question_media(m.url,p_name)
          or drkoc_security.matches_question_media(m.meta->>'imageUrl',p_name))
    ) or exists (
      select 1 from public.lesson_board_pages b join public.lesson_sessions s on s.id=b.lesson_session_id
      where s.teacher_id = v_source_teacher and s.student_id = v_actor and (
        drkoc_security.matches_question_media(b.background->>'url',p_name)
        or exists (select 1 from pg_catalog.jsonb_array_elements(
          case when pg_catalog.jsonb_typeof(b.content->'items')='array' then b.content->'items' else '[]'::jsonb end
        ) item where item->>'kind' = 'image' and drkoc_security.matches_question_media(item->>'url',p_name))
      )
    );
  end if;

  -- Eski öğrenci fotoğrafları ve öğretmen yanıtları, mevcut soru ilişkisine
  -- bağlı kalır. Veliye veya ilgisiz öğretmene özel soru görseli açılmaz.
  if exists (
    select 1 from public.questions q where
      drkoc_security.matches_question_media(q.image_url,p_name) or
      drkoc_security.matches_question_media(q.teacher_reply_image_url,p_name)
  ) then
    return exists (
      select 1 from public.questions q
      where (q.student_id = v_actor or public.is_active_teacher_of(q.student_id)) and (
        (drkoc_security.matches_question_media(q.image_url,p_name) and (p_owner is null or p_owner = q.student_id::text))
        or (drkoc_security.matches_question_media(q.teacher_reply_image_url,p_name) and (
          p_owner is null or exists (select 1 from public.teacher_students t where t.student_id=q.student_id and t.teacher_id::text=p_owner)
        ))
      )
    );
  end if;

  -- Henüz soru kaydına bağlanmamış yeni yükleme, yalnız yükleyen hesabın.
  return p_owner = v_actor::text;
end;
$fn$;
revoke all on function drkoc_security.can_read_legacy_question_media(text,text) from public,anon,authenticated;
grant execute on function drkoc_security.can_read_legacy_question_media(text,text) to anon,authenticated;

create or replace function drkoc_security.can_upload_legacy_question_media(p_name text)
returns boolean language sql stable security definer set search_path = '' as $fn$
  select auth.uid() is not null and case (storage.foldername(p_name))[1]
    when 'ai-solve' then (storage.foldername(p_name))[2] = auth.uid()::text
    when 'replies' then (storage.foldername(p_name))[2] = auth.uid()::text and public.is_teacher()
    when 'canli-ders' then exists (select 1 from public.lesson_sessions s
      where s.id::text=(storage.foldername(p_name))[2] and s.teacher_id=auth.uid())
    else (storage.foldername(p_name))[1] = auth.uid()::text
  end;
$fn$;
revoke all on function drkoc_security.can_upload_legacy_question_media(text) from public,anon,authenticated;
grant execute on function drkoc_security.can_upload_legacy_question_media(text) to anon,authenticated;

-- Hem eski genel SELECT'i hem de gelecekte eklenen permissive politikaları
-- aynı yetki sınırında tut. İmzalama ve erişim için olumlu bir politika da ver.
drop policy if exists drkoc_legacy_question_list_guard on storage.objects;
drop policy if exists drkoc_legacy_question_read on storage.objects;
create policy drkoc_legacy_question_read on storage.objects for select to authenticated using (
  bucket_id='question-images' and drkoc_security.can_read_legacy_question_media(name,owner_id)
);
create policy drkoc_legacy_question_list_guard on storage.objects as restrictive for select to anon,authenticated using (
  bucket_id <> 'question-images' or drkoc_security.can_read_legacy_question_media(name,owner_id)
);
drop policy if exists drkoc_legacy_question_upload_guard on storage.objects;
create policy drkoc_legacy_question_upload_guard on storage.objects as restrictive for insert to anon,authenticated
  with check (bucket_id <> 'question-images' or drkoc_security.can_upload_legacy_question_media(name));

commit;
