-- ScammerDB schema
-- Run this in the Supabase SQL editor (or via `supabase db push`)

create extension if not exists "pgcrypto";

-- Enum-like check on type and scam_category kept as text for flexibility.
create table if not exists public.reports (
  id              uuid primary key default gen_random_uuid(),
  type            text not null check (type in ('phone','bank_account','line_id','facebook','url','other')),
  value           text not null,
  value_normalized text generated always as (lower(regexp_replace(value, '\s|-', '', 'g'))) stored,
  description     text,
  scam_category   text not null check (scam_category in (
    'call_center','fake_slip','online_job','fake_investment','romance','phishing','other'
  )),
  risk_score      int  not null default 50 check (risk_score between 0 and 100),
  evidence_hash   text,
  evidence_url    text,
  reporter_ip_hash text,
  verified        boolean not null default false,
  created_at      timestamptz not null default now()
);

create index if not exists reports_value_idx        on public.reports (value_normalized);
create index if not exists reports_type_value_idx   on public.reports (type, value_normalized);
create index if not exists reports_created_at_idx   on public.reports (created_at desc);
create index if not exists reports_category_idx     on public.reports (scam_category);

-- Aggregate view: one row per (type, value) with stats
create or replace view public.reports_aggregated as
select
  type,
  value_normalized,
  min(value)                              as value,
  count(*)::int                           as report_count,
  max(created_at)                         as last_reported_at,
  min(created_at)                         as first_reported_at,
  bool_or(verified)                       as verified,
  (array_agg(scam_category order by created_at desc))[1] as latest_category,
  (
    select scam_category
    from public.reports r2
    where r2.type = r.type and r2.value_normalized = r.value_normalized
    group by scam_category
    order by count(*) desc, max(created_at) desc
    limit 1
  ) as dominant_category
from public.reports r
group by type, value_normalized;

-- Row level security: public can read, anonymous insert allowed via service role only.
alter table public.reports enable row level security;

drop policy if exists "reports_read_all" on public.reports;
create policy "reports_read_all" on public.reports
  for select using (true);

-- Inserts come from the server (service role), so no insert policy for anon.
