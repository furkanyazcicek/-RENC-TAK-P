# Supabase kök sertifikası

Bu dosya gizli anahtar veya şifre değildir. Yalnız Faz 10 yedekleme bağlantısında
sunucu sertifikasını doğrulamak için kullanılır; sistem güven deposunu değiştirmez.

- Resmî kaynak: https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt
- Kaynak URL'sinin resmî tanımı: https://github.com/supabase/supabase/blob/master/apps/studio/hooks/custom-content/custom-content.json (`ssl:certificate_url`, `env=prod`).
- Yöntem: https://supabase.com/docs/guides/platform/ssl-enforcement
- Alınma tarihi: 2026-09-30.

Node bağlantısında `rejectUnauthorized: true`, `pg_dump` bağlantısında
`sslmode=verify-full` korunur. Sertifika hataları doğrulamayı kapatarak aşılmaz.
