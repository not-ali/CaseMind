-- Case library for CaseMind. Each row stores one case with its suspects and variations
-- (evidence, questions, culprit, solution) as JSON, matching the shape used by lib/cases.js.
-- Culprit and solution text must never reach the browser, so RLS is enabled with no client
-- policies; all reads and writes go through the server-side admin client.

create table if not exists public.cases (
  id integer primary key check (id > 0),
  title text not null check (char_length(title) between 1 and 200),
  description text not null check (char_length(description) between 1 and 2000),
  suspects jsonb not null default '[]'::jsonb,
  variations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cases enable row level security;
