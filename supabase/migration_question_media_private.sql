-- SON ADIM: migration_question_media_access.sql uygulanmış, yetkili imzalı
-- medya okuyan web uygulaması yayımlanmış ve öğrenci/öğretmen akışları
-- doğrulanmış olmalıdır. Canlı yayın onayı ve canlı DB kural değişikliği
-- onayı olmadan çalıştırılmaz. Dosyalara veya kalıcı adreslere dokunulmaz.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '45s';

do $migration$
begin
  if pg_catalog.to_regprocedure('drkoc_security.can_read_legacy_question_media(text,text)') is null
    or not exists (select 1 from pg_catalog.pg_policies where schemaname='storage'
      and tablename='objects' and policyname='drkoc_legacy_question_read') then
    raise exception 'Yetkili medya okuma geçişi kurulmamış.';
  end if;
  if not exists (select 1 from storage.buckets where id='question-images') then
    raise exception 'Mevcut soru ve canlı ders kovası bulunamadı.';
  end if;
end
$migration$;

update storage.buckets set public = false where id='question-images' and public;
commit;
