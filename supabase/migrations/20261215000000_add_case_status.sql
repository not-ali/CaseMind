-- Adds lifecycle status (draft, published, archived) to public.cases.
-- Additive only: existing rows default to 'published' and RLS is unchanged.

alter table public.cases
  add column if not exists status text not null default 'published'
    constraint cases_status_check check (status in ('draft', 'published', 'archived'));

create index if not exists cases_status_id_idx
  on public.cases (status, id);
