-- Become PM: simple product analytics.
-- Run this once in Supabase → SQL Editor. Visitors can only ADD events; nobody can read them from the website.
create table if not exists public.becomepm_events (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  visitor text not null,          -- random id stored in the visitor's browser (no personal data)
  name text not null,             -- event name, e.g. case_start
  case_id text,                   -- which case, if any
  props jsonb default '{}'::jsonb -- extra details: grade, view, source…
);
alter table public.becomepm_events enable row level security;
drop policy if exists "anyone can add events" on public.becomepm_events;
create policy "anyone can add events" on public.becomepm_events for insert to anon, authenticated with check (true);

-- ===== Useful queries (run them in the SQL Editor) =====
-- 1) Visitors per day
-- select date(created_at) as day, count(distinct visitor) as visitors from becomepm_events group by 1 order by 1 desc;
-- 2) Case funnel: how many people start and finish each case
-- select case_id,
--   count(distinct visitor) filter (where name = 'case_start')  as started,
--   count(distinct visitor) filter (where name = 'case_work')   as reached_work,
--   count(distinct visitor) filter (where name = 'case_decide') as reached_decision,
--   count(distinct visitor) filter (where name = 'case_finish') as finished
-- from becomepm_events where case_id is not null group by 1 order by 2 desc;
-- 3) Grades per case
-- select case_id, props->>'grade' as grade, count(*) from becomepm_events where name = 'case_finish' group by 1,2 order by 1,2;
-- 4) Which pages people open
-- select props->>'view' as page, count(*) from becomepm_events where name = 'page_view' group by 1 order by 2 desc;
-- 5) Language choice and own interview questions
-- select name, props, count(*) from becomepm_events where name in ('lang','free_question') group by 1,2 order by 3 desc;
