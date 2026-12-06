create table if not exists public.investigation_boards (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  case_id integer not null check (case_id > 0),
  variation_index integer not null check (variation_index >= 0),
  status text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  discovered_ids text[] not null default '{}',
  positions jsonb not null default '{}'::jsonb,
  connections jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists investigation_boards_one_active_idx
  on public.investigation_boards (user_id, case_id)
  where status = 'active';

alter table public.investigation_boards enable row level security;

grant select, insert, update on public.investigation_boards to authenticated;

drop policy if exists "investigation_boards_select_own" on public.investigation_boards;
create policy "investigation_boards_select_own"
  on public.investigation_boards
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "investigation_boards_insert_own" on public.investigation_boards;
create policy "investigation_boards_insert_own"
  on public.investigation_boards
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "investigation_boards_update_own" on public.investigation_boards;
create policy "investigation_boards_update_own"
  on public.investigation_boards
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
