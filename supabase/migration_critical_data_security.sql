-- 19 Aralık 2026 canlı denetimi: yetki sınırlarını mevcut kayıtları
-- yeniden yazmadan daraltır. Eski politika adlarının kodlamasına güvenmez.
-- Önce izole PostgreSQL'de, ardından onaylı canlı işlemde bir bütün olarak çalıştırılır.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '45s';

-- Yalnız mevcut tek özel ders yöneticisine kayıt kuyruğu yetkisi verilir.
-- Sonradan öğretmen olan hesaplar bu yetkiyi miras almaz. Yeni öğretmenler
-- zaten uygulamadaki öğrenci onaylı davet akışını kullanabilir.
create schema if not exists drkoc_security;
revoke all on schema drkoc_security from public, anon, authenticated;

-- Tekrar çalıştırma sırasında daha sonra açılan öğretmene yetki verilmez.
do $migration$
begin
  if pg_catalog.to_regclass('drkoc_security.teacher_intake_operators') is null then
    if (select count(*) from public.profiles where role = 'teacher') <> 1 then
      raise exception 'Kayıt kuyruğu yöneticisi tekil olarak doğrulanamadı. İşlem durduruldu.';
    end if;
    create table drkoc_security.teacher_intake_operators (
      teacher_id uuid primary key references public.profiles(id) on delete cascade
    );
    insert into drkoc_security.teacher_intake_operators (teacher_id)
    select id from public.profiles where role = 'teacher';
  end if;
end
$migration$;
revoke all on drkoc_security.teacher_intake_operators from public, anon, authenticated;
alter table drkoc_security.teacher_intake_operators enable row level security;

create or replace function drkoc_security.is_intake_operator(p_actor uuid)
returns boolean language sql stable security definer set search_path = '' as $fn$
  select exists (
    select 1 from drkoc_security.teacher_intake_operators o
    join public.profiles p on p.id = o.teacher_id
    where o.teacher_id = p_actor and p.role = 'teacher'
  );
$fn$;

create or replace function drkoc_security.is_unassigned_student(p_student uuid)
returns boolean language sql stable security definer set search_path = '' as $fn$
  select exists (select 1 from public.profiles p where p.id = p_student and p.role = 'student')
    and not exists (select 1 from public.teacher_students l where l.student_id = p_student);
$fn$;
revoke all on function drkoc_security.is_intake_operator(uuid),
  drkoc_security.is_unassigned_student(uuid) from public, anon, authenticated;

-- İçerik tablolarının orijinal yayın sözleşmesi: yayınlanmış kayıtları
-- öğrenci okuyabilir, öğretmen kendi içerik yönetim ekranını kullanabilir.
-- Anonim erişim ve anonim yazma kapalıdır. Öğretmen taslaklarını ve
-- revizyonlarını öğrenciler göremez. Özel ölçme kataloğuna dokunulmaz.
do $migration$
declare r record;
begin
  for r in select tablename, policyname from pg_catalog.pg_policies
    where schemaname = 'public' and tablename in (
      'library_question_sets', 'structured_lessons', 'structured_lesson_revisions'
    )
  loop
    execute pg_catalog.format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end
$migration$;

alter table public.library_question_sets enable row level security;
alter table public.structured_lessons enable row level security;
alter table public.structured_lesson_revisions enable row level security;
revoke all on public.library_question_sets, public.structured_lessons,
  public.structured_lesson_revisions from public, anon, authenticated;
grant select, insert, update, delete on public.library_question_sets,
  public.structured_lessons, public.structured_lesson_revisions to authenticated;

create policy drkoc_question_sets_published on public.library_question_sets
  for select to authenticated using (auth.uid() is not null and status = 'published');
create policy drkoc_question_sets_teacher on public.library_question_sets
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy drkoc_structured_lessons_published on public.structured_lessons
  for select to authenticated using (
    status = 'published' and exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role in ('student', 'teacher')
    )
  );
create policy drkoc_structured_lessons_teacher on public.structured_lessons
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy drkoc_structured_revisions_teacher on public.structured_lesson_revisions
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- Eski geniş SELECT politikalarını, isimleri Türkçe karakter bozulmasından
-- etkilenmiş olsa da katalogdan bularak kaldırır. DML politikaları/izinleri
-- olduğu gibi kalır. Restrictive SELECT sınırı olası eski ALL politikasının
-- veya sonradan eklenen permissive politikanın erişimi genişletmesini önler.
do $migration$
declare r record;
begin
  for r in select tablename, policyname from pg_catalog.pg_policies
    where schemaname = 'public' and cmd = 'SELECT' and tablename in (
      'profiles', 'daily_logs', 'exams', 'questions', 'homeworks', 'mock_exams', 'mock_exam_subjects'
    )
  loop
    execute pg_catalog.format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end
$migration$;

-- Öğretmenin keşfedilebilir profil bilgisi eski Mesajlar akışı için korunur.
-- Öğrenci profilleri yalnız kendilerine ve onaylı ilişkilerine görünür.
create policy drkoc_profiles_read on public.profiles for select to authenticated using (
  auth.uid() is not null and (
    id = auth.uid() or role = 'teacher'
    or public.is_active_teacher_of(id) or public.is_linked_parent_of(id)
  )
);
create policy drkoc_profiles_read_guard on public.profiles as restrictive for select to anon, authenticated using (
  auth.uid() is not null and (
    id = auth.uid() or role = 'teacher'
    or public.is_active_teacher_of(id) or public.is_linked_parent_of(id)
  )
);

-- Soru gizli kalır: veli bu tabloyu okuyamaz. Diğer akademik kayıtlarda
-- öğrenci, aktif öğretmen ve onaylı veli mevcut erişimini korur.
do $migration$
declare table_name text;
declare predicate text;
begin
  foreach table_name in array array['daily_logs','exams','homeworks','mock_exams','questions'] loop
    predicate := 'auth.uid() is not null and (student_id = auth.uid() or public.is_active_teacher_of(student_id)'
      || case when table_name = 'questions' then ')' else ' or public.is_linked_parent_of(student_id))' end;
    execute pg_catalog.format('create policy drkoc_academic_read on public.%I for select to authenticated using (%s)', table_name, predicate);
    execute pg_catalog.format('create policy drkoc_academic_read_guard on public.%I as restrictive for select to anon, authenticated using (%s)', table_name, predicate);
  end loop;
end
$migration$;

create policy drkoc_mock_subjects_read on public.mock_exam_subjects for select to authenticated using (
  auth.uid() is not null and exists (
    select 1 from public.mock_exams m where m.id = mock_exam_id
      and (m.student_id = auth.uid() or public.is_active_teacher_of(m.student_id)
        or public.is_linked_parent_of(m.student_id))
  )
);
create policy drkoc_mock_subjects_read_guard on public.mock_exam_subjects as restrictive for select to anon, authenticated using (
  auth.uid() is not null and exists (
    select 1 from public.mock_exams m where m.id = mock_exam_id
      and (m.student_id = auth.uid() or public.is_active_teacher_of(m.student_id)
        or public.is_linked_parent_of(m.student_id))
  )
);

-- Eski geniş DML politikaları, bugün doğrudan akademik yazım izinleri
-- kaldırılmış olsa bile, gelecekteki grant değişikliklerinde sınır aşamaz.
-- Modern yetkili akademik RPC'lerin kendi kontrolü ve kayıt akışı değişmez.
do $migration$
declare table_name text;
declare operation text;
declare predicate text := 'auth.uid() is not null and (student_id = auth.uid() or public.is_active_teacher_of(student_id))';
begin
  foreach table_name in array array['daily_logs','exams','homeworks','mock_exams','questions'] loop
    foreach operation in array array['insert','update','delete'] loop
      execute pg_catalog.format('drop policy if exists %I on public.%I', 'drkoc_academic_' || operation || '_guard', table_name);
      execute pg_catalog.format('create policy %I on public.%I as restrictive for %s to anon, authenticated %s',
        'drkoc_academic_' || operation || '_guard', table_name, operation,
        case operation when 'insert' then 'with check (' || predicate || ')'
          when 'delete' then 'using (' || predicate || ')'
          else 'using (' || predicate || ') with check (' || predicate || ')' end);
    end loop;
  end loop;
end
$migration$;

-- Branş satırları da üst deneme kaydının yazma sınırını izler.
do $migration$
declare operation text;
declare predicate text := 'auth.uid() is not null and exists (select 1 from public.mock_exams m where m.id = mock_exam_id and (m.student_id = auth.uid() or public.is_active_teacher_of(m.student_id)))';
begin
  foreach operation in array array['insert','update','delete'] loop
    execute pg_catalog.format('drop policy if exists %I on public.mock_exam_subjects', 'drkoc_mock_subjects_' || operation || '_guard');
    execute pg_catalog.format('create policy %I on public.mock_exam_subjects as restrictive for %s to anon, authenticated %s',
      'drkoc_mock_subjects_' || operation || '_guard', operation,
      case operation when 'insert' then 'with check (' || predicate || ')'
        when 'delete' then 'using (' || predicate || ')'
        else 'using (' || predicate || ') with check (' || predicate || ')' end);
  end loop;
end
$migration$;

-- Yeni ilişki oluşturma yalnız mevcut yetkili kayıt yöneticisinin daha önce
-- hiçbir öğretmen ilişkisi olmayan öğrenciyle işlemi veya öğrenci onaylı davet.
-- Reddedilen/sonlandırılan bağın onay kuyruğundan tekrar açılmasına izin yok.
create or replace function public.teacher_unlinked_students()
returns table (student_id uuid, student_name text, email_hint text, grade smallint, target_exam text, registered_at timestamptz)
language sql stable security definer set search_path = '' as $fn$
  select p.id, p.full_name, public.mask_email(u.email::text), p.grade, p.target_exam, p.created_at
  from public.profiles p left join auth.users u on u.id = p.id
  where drkoc_security.is_intake_operator(auth.uid())
    and p.role = 'student' and drkoc_security.is_unassigned_student(p.id)
  order by p.created_at desc nulls last limit 100;
$fn$;

create or replace function public.teacher_add_student(p_student_id uuid)
returns void language plpgsql security definer set search_path = '' as $fn$
declare v_teacher uuid := auth.uid();
begin
  if not drkoc_security.is_intake_operator(v_teacher) then
    raise exception 'Öğrenci bağlantısı için öğrenci onaylı davet kullanın.' using errcode = '42501';
  end if;
  perform 1 from public.profiles p where p.id = p_student_id and p.role = 'student' for update;
  if exists(select 1 from public.teacher_students l where l.teacher_id=v_teacher and l.student_id=p_student_id and l.status='active') then
    return;
  end if;
  if not drkoc_security.is_unassigned_student(p_student_id) then
    raise exception 'Bu öğrenci için öğrenci onaylı davet gerekli.' using errcode = '42501';
  end if;
  insert into public.teacher_students (teacher_id, student_id, status, created_by, created_via, responded_at)
  values (v_teacher, p_student_id, 'active', v_teacher, 'teacher_add', pg_catalog.now());
end;
$fn$;

create or replace function public.teacher_dismiss_student(p_student_id uuid)
returns void language plpgsql security definer set search_path = '' as $fn$
declare v_teacher uuid := auth.uid();
begin
  if not drkoc_security.is_intake_operator(v_teacher) then
    raise exception 'Kayıt kuyruğunu yönetme yetkiniz yok.' using errcode = '42501';
  end if;
  perform 1 from public.profiles p where p.id=p_student_id and p.role='student' for update;
  if exists (select 1 from public.teacher_students l where l.teacher_id=v_teacher and l.student_id=p_student_id and l.status in ('active','rejected')) then
    return;
  end if;
  if not drkoc_security.is_unassigned_student(p_student_id) then
    raise exception 'Bu öğrenci kayıt kuyruğunda değil.' using errcode = '42501';
  end if;
  insert into public.teacher_students (teacher_id, student_id, status, created_by, created_via, responded_at)
  values (v_teacher, p_student_id, 'rejected', v_teacher, 'teacher_add', pg_catalog.now());
end;
$fn$;
revoke all on function public.teacher_unlinked_students(), public.teacher_add_student(uuid),
  public.teacher_dismiss_student(uuid) from public, anon;
grant execute on function public.teacher_unlinked_students(), public.teacher_add_student(uuid),
  public.teacher_dismiss_student(uuid) to authenticated;

-- Mevcut özel ders mesajları ve canlı ders sohbeti aktif öğrenci-öğretmen
-- bağında çalışmaya devam eder. İlk kayıt iletişimi yalnız tekil yetkili
-- kayıt yöneticisi ile henüz hiç ilişkisi olmayan öğrenci arasında açık.
-- Sonlandırılmış ilişki veya başka öğrenciye mesaj gönderimi kapalıdır.
create or replace function drkoc_security.can_send_message(p_sender uuid, p_receiver uuid)
returns boolean language sql stable security definer set search_path = '' as $fn$
  select coalesce(auth.uid() = p_sender and p_sender <> p_receiver and (
    exists (select 1 from public.teacher_students l where l.status = 'active' and (
      (l.teacher_id = p_sender and l.student_id = p_receiver)
      or (l.student_id = p_sender and l.teacher_id = p_receiver)
    ))
    or (drkoc_security.is_intake_operator(p_receiver) and drkoc_security.is_unassigned_student(p_sender))
    or (drkoc_security.is_intake_operator(p_sender) and drkoc_security.is_unassigned_student(p_receiver))
  ), false);
$fn$;
revoke all on function drkoc_security.can_send_message(uuid,uuid) from public, anon, authenticated;
-- Şema Data API'ye açılmaz, yalnız politikada kullanılan dar işlev çağrılabilir.
grant usage on schema drkoc_security to authenticated, anon;
grant execute on function drkoc_security.can_send_message(uuid,uuid) to authenticated, anon;

do $migration$
declare r record;
begin
  for r in select policyname from pg_catalog.pg_policies where schemaname='public' and tablename='messages' and cmd='INSERT' loop
    execute pg_catalog.format('drop policy %I on public.messages', r.policyname);
  end loop;
end
$migration$;
create policy drkoc_message_send on public.messages for insert to authenticated with check (
  drkoc_security.can_send_message(sender_id, receiver_id)
);
create policy drkoc_message_send_guard on public.messages as restrictive for insert to anon, authenticated with check (
  drkoc_security.can_send_message(sender_id, receiver_id)
);

-- Mesaj eki yüklerken aynı karşı taraf yetkisi. Geçersiz UUID yolunda
-- exception yerine false döner. Diğer depolama kovalarına dokunmaz.
create or replace function drkoc_security.can_upload_chat_attachment(p_name text)
returns boolean language sql stable security invoker set search_path = '' as $fn$
  select case when (storage.foldername(p_name))[1] = auth.uid()::text
    and (storage.foldername(p_name))[2] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
    then drkoc_security.can_send_message(auth.uid(), (storage.foldername(p_name))[2]::uuid)
    else false end;
$fn$;
revoke all on function drkoc_security.can_upload_chat_attachment(text) from public, anon, authenticated;
grant execute on function drkoc_security.can_upload_chat_attachment(text) to authenticated, anon;
drop policy if exists drkoc_chat_attachment_insert_guard on storage.objects;
create policy drkoc_chat_attachment_insert_guard on storage.objects as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'chat-attachments' or drkoc_security.can_upload_chat_attachment(name));

-- Soru kovasının anonim/genel dosya LİSTELEMESİNİ durdurur. Mevcut
-- public URL'ler bu aşamada çalışır, özel kova geçişi ayrı uygulama yayınıyla
-- tamamlanacaktır. AI sunucu indirmesi kendi ai-solve yolunda devam eder.
-- Storage public URL'lerinin RLS'yi atlaması nedeniyle bu yalnız ilk adımdır.
drop policy if exists drkoc_legacy_question_list_guard on storage.objects;
create policy drkoc_legacy_question_list_guard on storage.objects as restrictive for select to anon, authenticated using (
  bucket_id <> 'question-images' or (
    auth.uid() is not null and (
      owner_id = auth.uid()::text
      or ((storage.foldername(name))[1] = 'ai-solve' and (storage.foldername(name))[2] = auth.uid()::text)
    )
  )
);

commit;
