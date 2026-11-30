-- Become PM: private analytics for the site owner.
-- Run this once in Supabase → SQL Editor (after events.sql and feedback.sql).
-- Only the account with the email below can read the numbers; for everyone else the function refuses.
-- If you log in to Become PM with a different email, change it here and run again.

create or replace function public.becomepm_admin_stats(p_days int default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  owner_email constant text := 'inesasargsyan2021@gmail.com';
  since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 365)));
  result jsonb;
begin
  if coalesce(auth.jwt() ->> 'email', '') <> owner_email then
    raise exception 'not allowed';
  end if;

  select jsonb_build_object(
    'since', since,
    'totals', (select jsonb_build_object(
        'visitors', count(distinct visitor),
        'visitors7', count(distinct visitor) filter (where created_at > now() - interval '7 days'),
        'events', count(*),
        'starts', count(*) filter (where name = 'case_start'),
        'finishes', count(*) filter (where name = 'case_finish'),
        'mock', count(*) filter (where name = 'mock_answer'),
        'practice', count(*) filter (where name = 'practice'),
        'quiz', count(*) filter (where name = 'word_quiz'),
        'voice', count(*) filter (where name = 'voice_question'),
        'free', count(*) filter (where name = 'free_question'))
      from becomepm_events where created_at > since),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'visitors', v) order by day), '[]'::jsonb) from (
        select date(created_at) as day, count(distinct visitor) as v from becomepm_events where created_at > since group by 1) t),
    'funnel', (select coalesce(jsonb_agg(jsonb_build_object('case', case_id, 'start', s, 'work', w, 'decide', d, 'finish', f) order by s desc), '[]'::jsonb) from (
        select case_id,
          count(distinct visitor) filter (where name = 'case_start') as s,
          count(distinct visitor) filter (where name = 'case_work') as w,
          count(distinct visitor) filter (where name = 'case_decide') as d,
          count(distinct visitor) filter (where name = 'case_finish') as f
        from becomepm_events where created_at > since and case_id is not null group by 1) t),
    'grades', (select coalesce(jsonb_object_agg(g, n), '{}'::jsonb) from (
        select coalesce(props ->> 'grade', '?') as g, count(*) as n from becomepm_events where created_at > since and name = 'case_finish' group by 1) t),
    'pages', (select coalesce(jsonb_agg(jsonb_build_object('page', p, 'n', n) order by n desc), '[]'::jsonb) from (
        select coalesce(props ->> 'view', '?') as p, count(*) as n from becomepm_events where created_at > since and name = 'page_view' group by 1) t),
    'langs', (select coalesce(jsonb_object_agg(l, n), '{}'::jsonb) from (
        select coalesce(props ->> 'lang', 'ru') as l, count(distinct visitor) as n from becomepm_events where created_at > since and name = 'page_view' group by 1) t),
    'feedback', (select coalesce(jsonb_agg(jsonb_build_object('at', created_at, 'kind', kind, 'message', message, 'email', email, 'page', page, 'case', case_id, 'lang', lang) order by created_at desc), '[]'::jsonb) from (
        select * from becomepm_feedback order by created_at desc limit 100) t)
  ) into result;
  return result;
end;
$$;

revoke all on function public.becomepm_admin_stats(int) from public, anon;
grant execute on function public.becomepm_admin_stats(int) to authenticated;
