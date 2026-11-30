-- Become PM: "Report a problem / idea" messages.
-- Run this once in Supabase → SQL Editor. Visitors can only SEND messages; nobody can read them from the website.
create table if not exists public.becomepm_feedback (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  visitor text,                       -- random id stored in the visitor's browser
  user_id uuid,                       -- account id, if the person is logged in
  kind text not null default 'idea' check (kind in ('problem', 'idea', 'other')),
  message text not null check (char_length(message) between 1 and 2000),
  email text check (email is null or char_length(email) <= 200),
  page text,                          -- which screen they were on
  case_id text,                       -- which case, if any
  lang text,
  theme text,
  agent text                          -- browser, to help reproduce problems
);
alter table public.becomepm_feedback enable row level security;
drop policy if exists "anyone can send feedback" on public.becomepm_feedback;
create policy "anyone can send feedback" on public.becomepm_feedback for insert to anon, authenticated with check (true);

-- ===== Read the messages (run in the SQL Editor) =====
-- select created_at, kind, message, email, page, case_id, lang from becomepm_feedback order by created_at desc;
