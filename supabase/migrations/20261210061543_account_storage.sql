-- Memos, types, and the trash live in the signed-in user's account.
-- Every row belongs to one user, and only that user can read or change it.

create table public.memo_types (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  name text not null check (char_length(btrim(name)) between 1 and 12),
  color text not null,
  words text[] not null default '{}',
  fixed boolean not null default false,
  position integer not null,
  primary key (user_id, id)
);

create table public.memos (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  day date not null,
  time text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  type_id text not null,
  text text not null check (char_length(btrim(text)) between 1 and 100),
  trashed_at timestamptz,
  trashed_type_name text,
  primary key (user_id, id)
);

alter table public.memo_types enable row level security;
alter table public.memos enable row level security;

grant select, insert, update, delete on public.memo_types to authenticated;
grant select, insert, update, delete on public.memos to authenticated;

create policy "memo_types: owner reads" on public.memo_types for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "memo_types: owner inserts" on public.memo_types for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "memo_types: owner updates" on public.memo_types for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "memo_types: owner deletes" on public.memo_types for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "memos: owner reads" on public.memos for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "memos: owner inserts" on public.memos for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "memos: owner updates" on public.memos for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "memos: owner deletes" on public.memos for delete to authenticated
  using ((select auth.uid()) = user_id);
