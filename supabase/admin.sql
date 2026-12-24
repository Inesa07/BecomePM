-- Become PM: private analytics for the site owner.
-- Run this in Supabase → SQL Editor (after events.sql and feedback.sql). Run it again after each update of this file.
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
    'courses', (select coalesce(jsonb_object_agg(c, n), '{}'::jsonb) from (
        select coalesce(props ->> 'course', '?') as c, count(distinct visitor) as n from becomepm_events where created_at > since and name = 'page_view' and props ? 'course' group by 1) t),
    'features', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'events', n, 'people', p) order by p desc), '[]'::jsonb) from (
        select name, count(*) as n, count(distinct visitor) as p from becomepm_events
        where created_at > since and name in ('check_done', 'hw_submit', 'case_start', 'case_finish', 'lesson_open', 'practice', 'exam_start', 'exam_finish', 'cert_download', 'tutor', 'doc_download', 'project_report', 'review_done', 'mock_start', 'mock_answer', 'daily', 'word_quiz', 'plan_create', 'voice_mode')
        group by 1) t),
    'exams', (select jsonb_build_object(
        'started', count(distinct visitor) filter (where name = 'exam_start'),
        'finished', count(distinct visitor) filter (where name = 'exam_finish'),
        'passed', count(distinct visitor) filter (where name = 'exam_finish' and coalesce((props ->> 'score')::int, 0) >= 80))
      from becomepm_events where created_at > since),
    'site_funnel', (with v as (
        select visitor,
          bool_or(name in ('case_start', 'practice', 'lesson_open', 'mock_start', 'daily', 'word_quiz')) as tried,
          bool_or(name in ('case_finish', 'practice', 'exam_finish', 'mock_answer', 'daily')) as finished,
          count(distinct date(created_at)) as days
        from becomepm_events where created_at > since group by visitor)
      select jsonb_build_object('visited', count(*), 'tried', count(*) filter (where tried), 'finished', count(*) filter (where finished), 'returned', count(*) filter (where days > 1)) from v),
    'retention', (with f as (
        select visitor, min(date(created_at)) as d0 from becomepm_events group by visitor),
      r as (
        select f.visitor, f.d0,
          exists (select 1 from becomepm_events e where e.visitor = f.visitor and date(e.created_at) >= f.d0 + 1) as back1,
          exists (select 1 from becomepm_events e where e.visitor = f.visitor and date(e.created_at) >= f.d0 + 7) as back7
        from f where f.d0 > (now() - make_interval(days => greatest(1, least(p_days, 365))))::date)
      select jsonb_build_object(
        'new', count(*),
        'd1_base', count(*) filter (where d0 <= current_date - 1), 'd1', count(*) filter (where d0 <= current_date - 1 and back1),
        'd7_base', count(*) filter (where d0 <= current_date - 7), 'd7', count(*) filter (where d0 <= current_date - 7 and back7)) from r),
    'cohorts', (with f as (
        select visitor, min(date(created_at)) as d0 from becomepm_events group by visitor),
      w as (
        select date_trunc('week', f.d0)::date as wk, f.visitor,
          (select max(floor((date(e.created_at) - date_trunc('week', f.d0)::date) / 7)) from becomepm_events e where e.visitor = f.visitor) as last_wk
        from f where f.d0 > current_date - 56)
      select coalesce(jsonb_agg(jsonb_build_object('week', wk, 'users', u, 'w1', w1, 'w2', w2, 'w3', w3) order by wk), '[]'::jsonb) from (
        select wk, count(*) as u, count(*) filter (where last_wk >= 1) as w1, count(*) filter (where last_wk >= 2) as w2, count(*) filter (where last_wk >= 3) as w3
        from w group by wk) t),
    'feedback', (select coalesce(jsonb_agg(jsonb_build_object('at', created_at, 'kind', kind, 'message', message, 'email', email, 'page', page, 'case', case_id, 'lang', lang) order by created_at desc), '[]'::jsonb) from (
        select * from becomepm_feedback order by created_at desc limit 100) t)
  ) into result;
  return result;
end;
$$;

revoke all on function public.becomepm_admin_stats(int) from public, anon;
grant execute on function public.becomepm_admin_stats(int) to authenticated;
