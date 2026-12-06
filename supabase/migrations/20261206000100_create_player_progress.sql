-- Completed investigation attempts. Written server-side by app/api/progress/route.js through the
-- authenticated server client. Leaderboard reads use the admin client, so end users only see their own rows.

create table if not exists public.player_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  case_id integer not null check (case_id > 0),
  variation_index integer not null check (variation_index >= 0),
  outcome text not null check (outcome in ('correct', 'wrong', 'revealed')),
  status text not null default 'completed' check (status in ('completed')),
  elapsed_seconds integer not null check (elapsed_seconds between 0 and 86400),
  created_at timestamptz not null default now()
);

create index if not exists player_progress_case_outcome_idx
  on public.player_progress (case_id, outcome, elapsed_seconds);

create index if not exists player_progress_user_idx
  on public.player_progress (user_id);

alter table public.player_progress enable row level security;

grant select, insert on public.player_progress to authenticated;

drop policy if exists "player_progress_select_own" on public.player_progress;
create policy "player_progress_select_own"
  on public.player_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "player_progress_insert_own" on public.player_progress;
create policy "player_progress_insert_own"
  on public.player_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);
