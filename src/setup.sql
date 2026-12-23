-- N5 kanji sync: run once in Supabase → SQL Editor. Safe to run again.
create table if not exists public.sync_state (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  device_id  text not null check (length(device_id) between 8 and 64),
  doc        jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, device_id)
);
alter table public.sync_state enable row level security;
revoke all on public.sync_state from anon, authenticated;
grant select, insert, update on public.sync_state to authenticated;

drop policy if exists "own rows: read" on public.sync_state;
drop policy if exists "own rows: add" on public.sync_state;
drop policy if exists "own rows: change" on public.sync_state;
create policy "own rows: read"   on public.sync_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows: add"    on public.sync_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own rows: change" on public.sync_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- private bucket: each user only sees the folder named after their own user id
insert into storage.buckets (id, name, public, file_size_limit) values ('decks', 'decks', false, 5242880)
on conflict (id) do update set public = false, file_size_limit = 5242880;
drop policy if exists "own decks: read" on storage.objects;
drop policy if exists "own decks: add" on storage.objects;
drop policy if exists "own decks: change" on storage.objects;
create policy "own decks: read"   on storage.objects for select to authenticated using (bucket_id = 'decks' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own decks: add"    on storage.objects for insert to authenticated with check (bucket_id = 'decks' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own decks: change" on storage.objects for update to authenticated using (bucket_id = 'decks' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'decks' and (storage.foldername(name))[1] = (select auth.uid())::text);
