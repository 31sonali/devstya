-- Phase 11A: Non-destructive migration extending db/001_init.sql
-- Adds inquiry source tracking, idempotency protection, and status audit history.
begin;

alter table submissions
  add column if not exists source text not null default 'website'
    check (source in ('website','configurator','ai_concierge','contact','join'));

alter table submissions
  add column if not exists idempotency_key text unique;

create index if not exists submissions_source_idx on submissions (source, created_at desc);

create table if not exists inquiry_status_history (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references submissions(id) on delete cascade,
  previous_status text,
  new_status text not null check (new_status in ('New','Contacted','Under Review','Confirmed','Completed','Cancelled')),
  note text,
  changed_by text not null default 'system',
  created_at timestamptz not null default now()
);

create index if not exists inquiry_status_history_sub_idx
  on inquiry_status_history (submission_id, created_at desc);

-- Enforce strict server-only access via RLS
alter table inquiry_status_history enable row level security;
revoke all on inquiry_status_history from public;

commit;
