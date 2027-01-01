begin;
create table if not exists content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('opportunities','services','gallery','testimonials','settings')),
  status text not null default 'draft' check (status in ('draft','published','closed','archived')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists content_public_idx on content (kind,status,created_at desc);
create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('hire','join','contact')),
  reference text not null unique,
  status text not null default 'New' check (status in ('New','Contacted','Under Review','Confirmed','Completed','Cancelled')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  opportunity_id uuid references content(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists submissions_kind_idx on submissions (kind,created_at desc);
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references submissions(id) on delete restrict,
  enquiry_id uuid not null references submissions(id) on delete restrict,
  status text not null default 'Assigned' check (status in ('Assigned','Confirmed','Completed','Cancelled')),
  created_at timestamptz not null default now(),
  unique(worker_id,enquiry_id)
);
create table if not exists rate_limits (
  client_key text not null,
  bucket timestamptz not null,
  hits integer not null check(hits between 1 and 8),
  primary key (client_key,bucket)
);
alter table content enable row level security;
alter table submissions enable row level security;
alter table assignments enable row level security;
alter table rate_limits enable row level security;
revoke all on content,submissions,assignments,rate_limits from public;
-- Application connects server-side using the table owner. No browser DB credentials.
commit;
