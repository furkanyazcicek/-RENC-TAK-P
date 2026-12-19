import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

// Tamamen sentetik, yerel PostgreSQL. Canlı kimlik/dosya/bağlantı kullanılmaz.
const db = new PGlite()
const migration = readFileSync(new URL('../supabase/migration_critical_data_security.sql', import.meta.url), 'utf8')
const ids = Object.fromEntries(['owner', 'teacher', 'student', 'foreign', 'parent', 'stranger', 'newStudent', 'dismissed'].map((name, i) => [name, `44000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`]))
const q = value => `'${value}'`
const rows = async (sql, params = []) => (await db.query(sql, params)).rows
const count = async (table, condition = 'true') => Number((await rows(`select count(*) as n from ${table} where ${condition}`))[0].n)
let checks = 0
async function equal(actual, expected, label) {
  assert.deepEqual(await actual, expected, label)
  checks++
}
async function denied(sql, label) {
  await assert.rejects(db.exec(sql), label)
  checks++
}
async function role(id, name = 'authenticated') {
  await db.exec('reset role')
  await db.query("select set_config('app.uid',$1,false)", [id ?? ''])
  if (name !== 'admin') await db.exec(`set role ${name}`)
}

try {
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create schema storage;
    grant usage on schema public,auth,storage to anon,authenticated;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('app.uid',true),'')::uuid;
    $$;
    create function storage.foldername(name text) returns text[] language sql immutable as $$
      select string_to_array(name,'/');
    $$;
    create table auth.users(id uuid primary key,email text);
    create table public.profiles(id uuid primary key references auth.users(id),full_name text not null,
      role text not null,grade smallint,target_exam text,created_at timestamptz default now());
    create table public.teacher_students(teacher_id uuid references profiles(id),student_id uuid references profiles(id),
      status text not null,created_by uuid,created_via text,responded_at timestamptz,unique(teacher_id,student_id));
    create table public.parent_links(parent_id uuid,student_id uuid,status text);
    create function public.is_teacher() returns boolean language sql stable security definer set search_path='' as $$
      select exists(select 1 from public.profiles where id=auth.uid() and role='teacher');
    $$;
    create function public.is_active_teacher_of(p_student uuid) returns boolean language sql stable security definer set search_path='' as $$
      select exists(select 1 from public.teacher_students where teacher_id=auth.uid() and student_id=p_student and status='active');
    $$;
    create function public.is_linked_parent_of(p_student uuid) returns boolean language sql stable security definer set search_path='' as $$
      select exists(select 1 from public.parent_links where parent_id=auth.uid() and student_id=p_student and status='active');
    $$;
    create function public.mask_email(p_email text) returns text language sql immutable as $$ select left(p_email,2)||'***'; $$;
    create table public.daily_logs(id uuid primary key default gen_random_uuid(),student_id uuid not null, note text);
    create table public.exams(id uuid primary key default gen_random_uuid(),student_id uuid not null, note text);
    create table public.questions(id uuid primary key default gen_random_uuid(),student_id uuid not null, note text);
    create table public.homeworks(id uuid primary key default gen_random_uuid(),student_id uuid not null, note text);
    create table public.mock_exams(id uuid primary key default gen_random_uuid(),student_id uuid not null, note text);
    create table public.mock_exam_subjects(id uuid primary key default gen_random_uuid(),mock_exam_id uuid references mock_exams(id));
    create table public.library_question_sets(id uuid primary key default gen_random_uuid(),status text not null);
    create table public.structured_lessons(id uuid primary key default gen_random_uuid(),status text not null);
    create table public.structured_lesson_revisions(id uuid primary key default gen_random_uuid(),lesson_id uuid references structured_lessons(id));
    create table public.messages(id uuid primary key default gen_random_uuid(),sender_id uuid,receiver_id uuid,content text);
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,owner_id text,name text);
    grant select,insert,update,delete on all tables in schema public,storage to anon,authenticated;

    alter table public.profiles enable row level security;
    create policy "Eski bozuk kodlamalı profil politikası" on profiles for select using (auth.uid()=id or public.is_teacher());
    create policy "Yeni profil politikası" on profiles for select using (auth.uid()=id or public.is_active_teacher_of(id) or public.is_linked_parent_of(id));
    alter table public.teacher_students enable row level security;
    create policy teacher_students_read on teacher_students for select using (auth.uid()=teacher_id or auth.uid()=student_id);
    alter table public.parent_links enable row level security;
    create policy rl_parent on parent_links for select using (auth.uid()=parent_id or auth.uid()=student_id);
    alter table public.messages enable row level security;
    create policy message_read on messages for select using(auth.uid()=sender_id or auth.uid()=receiver_id);
    create policy message_send_old on messages for insert with check(auth.uid()=sender_id);
    alter table storage.objects enable row level security;
    create policy object_read_old on storage.objects for select using(bucket_id='question-images' or bucket_id='library-files' or owner_id=auth.uid()::text);
    create policy object_upload_old on storage.objects for insert with check(auth.uid() is not null);
    revoke insert,update,delete on teacher_students,parent_links from authenticated,anon;
  `)

  for (const name of ['owner','student','foreign','parent','stranger','newStudent','dismissed']) {
    const type = name === 'owner' ? 'teacher' : ['parent','stranger'].includes(name) ? 'parent' : 'student'
    await db.query('insert into auth.users(id,email) values($1,$2)', [ids[name],`${name}@example.invalid`])
    await db.query('insert into profiles(id,full_name,role,grade,target_exam) values($1,$2,$3,12,\'TYT\')', [ids[name],name,type])
  }
  await db.exec(`insert into teacher_students values(${q(ids.owner)},${q(ids.student)},'active',${q(ids.owner)},'legacy',now());
    insert into parent_links values(${q(ids.parent)},${q(ids.student)},'active');
    insert into messages(sender_id,receiver_id,content) values(${q(ids.student)},${q(ids.owner)},'önceki mesaj');
    insert into storage.objects(bucket_id,owner_id,name) values
      ('question-images',${q(ids.student)},'ai-solve/${ids.student}/own.jpg'),
      ('question-images',${q(ids.foreign)},'ai-solve/${ids.foreign}/other.jpg'),
      ('library-files',null,'ders.pdf');
    insert into library_question_sets(status) values('published'),('draft');
    insert into structured_lessons(status) values('published'),('draft');
    insert into structured_lesson_revisions(lesson_id) select id from structured_lessons;
  `)
  for (const table of ['daily_logs','exams','questions','homeworks','mock_exams']) {
    await db.exec(`alter table ${table} enable row level security;
      create policy "ÃEski genel öğretmen izni" on ${table} for all using(auth.uid()=student_id or public.is_teacher()) with check(auth.uid()=student_id or public.is_teacher());
      create policy "Yeni aktif öğretmen okuması" on ${table} for select using(auth.uid()=student_id or public.is_active_teacher_of(student_id));
      insert into ${table}(student_id,note) values(${q(ids.student)},'öğrenci kaydı'),(${q(ids.foreign)},'diğer öğrenci kaydı');
    `)
  }
  await db.exec(`alter table mock_exam_subjects enable row level security;
    create policy mock_old on mock_exam_subjects for all using(true) with check(true);
    insert into mock_exam_subjects(mock_exam_id) select id from mock_exams;`)

  const protectedTables = ['profiles','daily_logs','exams','questions','homeworks','mock_exams','mock_exam_subjects','messages','library_question_sets','structured_lessons','structured_lesson_revisions','storage.objects','teacher_students','parent_links']
  const before = Object.fromEntries(await Promise.all(protectedTables.map(async table => [table,await count(table)])))
  await db.exec(migration)
  const after = Object.fromEntries(await Promise.all(protectedTables.map(async table => [table,await count(table)])))
  await equal(after,before,'Göç, mevcut uygulama kayıtlarını değiştirmemeli')
  await equal(count('drkoc_security.teacher_intake_operators'),1,'Yalnız mevcut öğretmen kuyruk yöneticisi')

  // İkinci bir öğretmen daha sonra yetkili bir yönetici tarafından ekleniyor.
  await db.query('insert into auth.users values($1,$2)',[ids.teacher,'teacher@example.invalid'])
  await db.query('insert into profiles(id,full_name,role) values($1,$2,\'teacher\')',[ids.teacher,'Diğer öğretmen'])
  await db.exec(`insert into teacher_students values(${q(ids.teacher)},${q(ids.foreign)},'active',${q(ids.teacher)},'invite',now());`)
  await db.exec(migration)
  await equal(count('drkoc_security.teacher_intake_operators'),1,'Göç tekrarı yeni öğretmene kuyruk yetkisi vermemeli')

  await role(null,'anon')
  for (const table of ['library_question_sets','structured_lessons','structured_lesson_revisions']) {
    await denied(`select * from ${table}`,'Anonim içerik okuması kapalı')
    await denied(`delete from ${table}`,'Anonim içerik silmesi kapalı')
    await denied(`update ${table} set id=gen_random_uuid()`,'Anonim içerik güncellemesi kapalı')
    await denied(table === 'structured_lesson_revisions' ? `insert into ${table} default values` : `insert into ${table}(status) values('published')`,'Anonim içerik yazması kapalı')
  }
  await equal(count('storage.objects',"bucket_id='question-images'"),0,'Anonim soru dosyası listeleme kapalı')
  await equal(count('storage.objects',"bucket_id='library-files'"),1,'Kamuya açık ders kaynağı erişimi korunmalı')
  await denied(`insert into messages(sender_id,receiver_id,content) values(${q(ids.student)},${q(ids.owner)},'anon')`,'Anonim mesaj kapalı')

  await role(ids.student)
  await equal(count('library_question_sets'),1,'Öğrenci sadece yayınlanmış soruyu görür')
  await equal(count('structured_lessons'),1,'Öğrenci sadece yayınlanmış dersi görür')
  await equal(count('structured_lesson_revisions'),0,'Öğrenci taslak revizyonları göremez')
  await denied("insert into structured_lessons(status) values('published')",'Öğrenci içerik yayınlayamaz')
  await denied("insert into library_question_sets(status) values('published')",'Öğrenci soru yayınlayamaz')
  await equal(count('profiles',`id=${q(ids.foreign)}`),0,'Öğrenci yabancı profilini göremez')
  for (const table of ['daily_logs','exams','homeworks','questions','mock_exams','mock_exam_subjects']) await equal(count(table),1,`${table} kendi kaydı`)
  await equal(count('messages'),1,'Mevcut mesaj korunmalı')
  await db.exec(`insert into messages(sender_id,receiver_id,content) values(${q(ids.student)},${q(ids.owner)},'aktif bağ')`)
  await denied(`insert into messages(sender_id,receiver_id,content) values(${q(ids.student)},${q(ids.teacher)},'yabancı öğretmen')`,'İlişkisiz öğretmene mesaj kapalı')
  await denied(`insert into messages(sender_id,receiver_id,content) values(${q(ids.student)},${q(ids.foreign)},'yabancı öğrenci')`,'Öğrenciden öğrenciye mesaj kapalı')
  await denied(`insert into messages(sender_id,receiver_id,content) values(${q(ids.owner)},${q(ids.student)},'kimlik taklidi')`,'Gönderen kimliği taklidi kapalı')
  await equal(count('storage.objects',"bucket_id='question-images'"),1,'Kendi AI dosyası görünür, yabancı dosya listelenmez')
  await db.exec(`insert into storage.objects(bucket_id,owner_id,name) values('chat-attachments',${q(ids.student)},'${ids.student}/${ids.owner}/ok.jpg')`)
  await denied(`insert into storage.objects(bucket_id,owner_id,name) values('chat-attachments',${q(ids.student)},'${ids.student}/${ids.teacher}/denied.jpg')`,'İlişkisiz mesaj eki yükleme kapalı')
  await denied(`insert into storage.objects(bucket_id,owner_id,name) values('chat-attachments',${q(ids.student)},'${ids.student}/not-a-uuid/denied.jpg')`,'Geçersiz dosya yolu reddedilir')

  await role(ids.owner)
  await equal(count('profiles',`id=${q(ids.foreign)}`),0,'Öğretmen yabancı öğrencinin profilini göremez')
  for (const table of ['daily_logs','exams','homeworks','questions','mock_exams','mock_exam_subjects']) await equal(count(table),1,`${table} aktif öğretmen kapsamı`)
  await equal(count('library_question_sets'),2,'Öğretmen mevcut içerik yönetimini kullanabilir')
  await equal(count('structured_lesson_revisions'),2,'Öğretmen revizyonları görür')
  await db.exec("insert into structured_lessons(status) values('draft')")
  await equal(count('structured_lessons'),3,'Öğretmen taslak üretebilir')
  await denied(`insert into daily_logs(student_id,note) values(${q(ids.foreign)},'yabancı kayıt')`,'Eski genel yazma politikası yabancı öğrenciye açık kalmamalı')
  await db.exec('reset role')
  const foreignMock = (await rows(`select id from mock_exams where student_id=${q(ids.foreign)}`))[0].id
  await role(ids.owner)
  await denied(`insert into mock_exam_subjects(mock_exam_id) values(${q(foreignMock)})`,'Yabancı deneme branşı yazılamaz')
  await equal((await rows('select student_id from public.teacher_unlinked_students()')).map(r=>r.student_id).sort(),[ids.newStudent,ids.dismissed].sort(),'Kuyruk yalnız henüz ilişkisiz öğrencileri gösterir')
  await denied(`select public.teacher_add_student(${q(ids.foreign)})`,'Diğer öğretmenin öğrencisi doğrudan alınamaz')
  await db.exec(`select public.teacher_dismiss_student(${q(ids.dismissed)})`)
  await denied(`select public.teacher_add_student(${q(ids.dismissed)})`,'Reddedilen kayıt onaysız yeniden açılamaz')

  await role(ids.teacher)
  await equal(count('daily_logs'),1,'İkinci öğretmen yalnız kendi öğrencisini okur')
  await equal(count('profiles',`id=${q(ids.student)}`),0,'İkinci öğretmen başka öğretmenin öğrencisini göremez')
  await equal((await rows('select * from public.teacher_unlinked_students()')).length,0,'Yeni öğretmen kayıt kuyruğunu göremez')
  await denied(`select public.teacher_add_student(${q(ids.newStudent)})`,'Yeni öğretmen doğrudan ilişki oluşturamaz')
  await denied(`select public.teacher_dismiss_student(${q(ids.newStudent)})`,'Yeni öğretmen kayıt reddedemez')

  await role(ids.newStudent)
  await db.exec(`insert into messages(sender_id,receiver_id,content) values(${q(ids.newStudent)},${q(ids.owner)},'kayıt iletişimi')`)
  await denied(`insert into messages(sender_id,receiver_id,content) values(${q(ids.newStudent)},${q(ids.teacher)},'yabancı öğretmen')`,'İlk kayıt iletişimi yalnız kuyruk yöneticisiyle')
  await role(ids.owner)
  await db.exec(`select public.teacher_add_student(${q(ids.newStudent)}); select public.teacher_add_student(${q(ids.newStudent)})`)
  await equal(count('profiles',`id=${q(ids.newStudent)}`),1,'Mevcut kayıt yöneticisinin onay akışı çalışır')

  await role(ids.parent)
  await equal(count('daily_logs'),1,'Onaylı veli günlük kaydı görür')
  await equal(count('exams'),1,'Onaylı veli branş denemesini görür')
  await equal(count('mock_exam_subjects'),1,'Onaylı veli deneme alt sonucunu görür')
  await equal(count('homeworks'),1,'Onaylı veli ödevi görür')
  await equal(count('questions'),0,'Veli özel soru metnini göremez')
  await equal(count('messages'),0,'Veli öğrenci yazışmasını göremez')
  await equal(count('structured_lessons'),0,'Veli kısıtlı ders içeriğini göremez')
  await denied(`insert into messages(sender_id,receiver_id,content) values(${q(ids.parent)},${q(ids.student)},'veli')`,'Veli öğrenci mesajlaşma kanalını kullanamaz')
  await role(ids.stranger)
  await equal(count('daily_logs'),0,'Bağsız veli akademik veri göremez')

  await role(null,'admin')
  await db.exec(`update teacher_students set status='removed' where teacher_id=${q(ids.owner)} and student_id=${q(ids.student)}`)
  await role(ids.student)
  await equal(count('messages'),2,'Bağ sonlandırıldığında eski yazışmalar korunur')
  await denied(`insert into messages(sender_id,receiver_id,content) values(${q(ids.student)},${q(ids.owner)},'bağ sonlandı')`,'Sonlandırılan ilişki yeni mesaj açılamaz')
  await role(ids.owner)
  await equal(count('daily_logs'),0,'Sonlandırılan bağ eski öğrenci kaydını açmaz')
  await denied(`select public.teacher_add_student(${q(ids.student)})`,'Sonlandırılan ilişki kuyruktan tekrar açılamaz')

  // Özel kova geçişinin ilişkili ve ilişkisiz dosyalarda pozitif/negatif
  // kontrolleri. Gerçek depolama nesnesi veya öğrenci kaydı kullanılmaz.
  await role(null,'admin')
  const lesson = '55000000-0000-4000-8000-000000000001'
  const laterLesson = '55000000-0000-4000-8000-000000000002'
  const otherLesson = '55000000-0000-4000-8000-000000000003'
  const base = 'https://aazadigklxnvbtwrtszj.supabase.co/storage/v1/object/public/question-images/'
  const studentImage = `${ids.student}/soru ö.png`
  const reply = `replies/${ids.owner}/reply.png`
  const shared = `canli-ders/${lesson}/shared.pdf`
  const hidden = `canli-ders/${lesson}/hidden.pdf`
  const board = `canli-ders/${lesson}/board.png`
  await db.exec(`
    update teacher_students set status='active' where teacher_id=${q(ids.owner)} and student_id=${q(ids.student)};
    alter table questions add column image_url text, add column teacher_reply_image_url text;
    update questions set image_url=${q(base + encodeURI(studentImage))},teacher_reply_image_url=${q(base+reply)} where student_id=${q(ids.student)};
    create table lesson_sessions(id uuid primary key,teacher_id uuid,student_id uuid);
    create table lesson_materials(lesson_session_id uuid,url text,meta jsonb,visible_to_student boolean);
    create table lesson_board_pages(lesson_session_id uuid,background jsonb,content jsonb);
    create table storage.buckets(id text primary key,public boolean);
    insert into storage.buckets values('question-images',true),('library-files',true);
    insert into lesson_sessions values
      (${q(lesson)},${q(ids.owner)},${q(ids.student)}),
      (${q(laterLesson)},${q(ids.owner)},${q(ids.newStudent)}),
      (${q(otherLesson)},${q(ids.teacher)},${q(ids.foreign)});
    insert into lesson_materials values
      (${q(lesson)},${q(base+shared)},'{}',true),
      (${q(lesson)},${q(base+hidden)},'{}',false),
      (${q(laterLesson)},${q(base+shared)},'{}',true),
      (${q(otherLesson)},${q(base+hidden)},'{}',true);
    insert into lesson_board_pages values (${q(lesson)},'{}',${q(JSON.stringify({items:[{kind:'image',url:base+board}]}))});
    insert into storage.objects(bucket_id,owner_id,name) values
      ('question-images',${q(ids.student)},${q(studentImage)}),
      ('question-images',${q(ids.owner)},${q(reply)}),
      ('question-images',${q(ids.owner)},${q(shared)}),
      ('question-images',${q(ids.owner)},${q(hidden)}),
      ('question-images',${q(ids.owner)},${q(board)});
  `)
  const mediaAccess = readFileSync(new URL('../supabase/migration_question_media_access.sql', import.meta.url), 'utf8')
  const mediaPrivate = readFileSync(new URL('../supabase/migration_question_media_private.sql', import.meta.url), 'utf8')
  const objectCount = await count('storage.objects')
  await db.exec(mediaAccess)
  await db.exec(mediaAccess)
  await equal((await rows("select public from storage.buckets where id='question-images'"))[0].public,true,'Okuma geçişi mevcut web adreslerini kesmemeli')
  await equal(count('storage.objects'),objectCount,'Okuma geçişi dosya kayıtlarına dokunmamalı')
  const visible = path => count('storage.objects',`bucket_id='question-images' and name=${q(path)}`)
  await role(null,'anon')
  await equal(visible(studentImage),0,'Anonim kullanıcı öğrenci dosyası imzalayamaz')
  await role(ids.student)
  await equal(visible(studentImage),1,'Türkçe isimli mevcut öğrenci fotoğrafı açılmalı')
  await equal(visible(reply),1,'Öğrenci öğretmeninin mevcut yanıtını açabilmeli')
  await equal(visible(shared),1,'Paylaşılmış ders belgesi açılmalı')
  await equal(visible(board),1,'Ortak tahtadaki eski görsel açılmalı')
  await equal(visible(hidden),0,'Paylaşılmamış ders dosyası gizli')
  await denied(`insert into storage.objects(bucket_id,owner_id,name) values('question-images',${q(ids.student)},'ai-solve/${ids.foreign}/spoof.jpg')`,'Yabancı AI klasörüne yükleme yok')
  await denied(`insert into storage.objects(bucket_id,owner_id,name) values('question-images',${q(ids.student)},'canli-ders/${lesson}/spoof.pdf')`,'Öğrenci öğretmen klasörüne yükleyemez')
  await role(ids.owner)
  await equal(visible(studentImage),1,'Aktif öğretmen eski öğrenci görselini açabilmeli')
  await equal(visible(hidden),1,'Kaynak öğretmen kendi dosyasını tekrar kullanabilir')
  await equal(count('storage.objects',`name like 'ai-solve/${ids.student}/%'`),0,'Öğretmen özel AI fotoğrafını doğrudan okuyamaz')
  await role(ids.newStudent)
  await equal(visible(shared),1,'Aynı öğretmenin yeni derste paylaştığı belge açılır')
  await equal(visible(board),0,'Önceki dersin paylaşılmamış görseli gizli')
  await role(ids.foreign)
  await equal(visible(studentImage),0,'Başka öğrenci soru fotoğrafını imzalayamaz')
  await equal(visible(hidden),0,'Başka öğretmenin materyal referansı yetki vermez')
  await role(ids.teacher)
  await equal(visible(reply),0,'Başka öğretmen çözüm görselini okuyamaz')
  await role(ids.parent)
  await equal(visible(studentImage),0,'Veli özel soru fotoğrafını okuyamaz')
  await role(null,'admin')
  await db.exec(mediaPrivate)
  await db.exec(mediaPrivate)
  await equal((await rows("select public from storage.buckets where id='question-images'"))[0].public,false,'Son geçiş açık kova adresini kapatır')
  await equal((await rows("select public from storage.buckets where id='library-files'"))[0].public,true,'Kütüphane kovası değişmez')
  await equal(count('storage.objects'),objectCount,'Özel kova geçişinde dosya sayısı değişmez')
  await db.exec(`update teacher_students set status='removed' where teacher_id=${q(ids.owner)} and student_id=${q(ids.student)}`)
  await role(ids.owner)
  await equal(visible(studentImage),0,'Öğretmen bağlantısı bitince soru fotoğrafı kapanır')
  await equal(visible(reply),0,'Bağ bitince öğretmen öğrenciye ait yanıt kaydını okuyamaz')
  console.log(`Kritik veri güvenliği: ${checks} yerel kontrol geçti.`)
} finally {
  await db.close()
}
