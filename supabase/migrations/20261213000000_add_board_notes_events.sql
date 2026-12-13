-- Adds per-board notes and events. Additive only: existing rows receive empty
-- arrays, and RLS policies on investigation_boards are not modified.
alter table public.investigation_boards
  add column if not exists notes  jsonb not null default '[]'::jsonb,
  add column if not exists events jsonb not null default '[]'::jsonb;
