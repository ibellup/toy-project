-- Alarms: a memo can carry one alarm time, and each signed-in device that allowed
-- notifications keeps a push subscription. Every minute the server sends the alarms that came due.

alter table public.memos
  add column alarm_at timestamptz,
  add column alarm_sent_at timestamptz;

-- Only alarms still waiting to ring are scanned.
create index memos_waiting_alarm_idx on public.memos (alarm_at)
  where alarm_at is not null and alarm_sent_at is null and trashed_at is null;

-- A changed alarm rings again at its new time; the old time no longer counts.
create function public.reset_alarm_sent()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.alarm_at is distinct from old.alarm_at then
    new.alarm_sent_at := null;
  end if;
  return new;
end;
$$;

create trigger memos_reset_alarm_sent
  before update of alarm_at on public.memos
  for each row execute function public.reset_alarm_sent();

create table public.push_subscriptions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null check (endpoint like 'https://%'),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, endpoint)
);

alter table public.push_subscriptions enable row level security;

grant select, insert, update, delete on public.push_subscriptions to authenticated;

create policy "push_subscriptions: owner reads" on public.push_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "push_subscriptions: owner inserts" on public.push_subscriptions for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "push_subscriptions: owner updates" on public.push_subscriptions for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "push_subscriptions: owner deletes" on public.push_subscriptions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Marks the alarms that just came due as sent and hands them over, so each rings at most once.
-- Alarms more than 3 minutes late are skipped: a memo restored from the trash after its time stays quiet.
create function public.claim_due_alarms()
returns table (memo_user uuid, memo_id text, memo_day date, memo_text text, type_name text)
language sql
security invoker
set search_path = ''
as $$
  with due as (
    update public.memos as m
    set alarm_sent_at = now()
    where m.alarm_at <= now()
      and m.alarm_at > now() - interval '3 minutes'
      and m.alarm_sent_at is null
      and m.trashed_at is null
    returning m.user_id, m.id, m.day, m.text, m.type_id
  )
  select due.user_id, due.id, due.day, due.text, coalesce(t.name, '메모')
  from due
  left join public.memo_types as t on t.user_id = due.user_id and t.id = due.type_id;
$$;

revoke execute on function public.claim_due_alarms() from public, anon, authenticated;
grant execute on function public.claim_due_alarms() to service_role;

-- Call the sender every minute. Its address and shared secret live in Vault, outside the repository.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'send-alarms',
  '* * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/send-alarms',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-alarm-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'alarm_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
  $$
);
