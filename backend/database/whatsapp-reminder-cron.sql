-- Run this only after deploying the send-whatsapp-reminders Edge Function.
-- Replace placeholder values in the Supabase SQL Editor; do not commit them.
-- 03:30 UTC is 09:00 Asia/Kolkata every day.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- In the Supabase SQL Editor, replace each placeholder before running.
select vault.create_secret('https://YOUR_PROJECT_REF.supabase.co', 'pawn_shop_project_url');
select vault.create_secret('YOUR_SUPABASE_SECRET_KEY', 'pawn_shop_secret_key');

select cron.schedule(
  'gold-pawn-shop-daily-whatsapp-reminders',
  '30 3 * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'pawn_shop_project_url') || '/functions/v1/send-whatsapp-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'pawn_shop_secret_key')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
