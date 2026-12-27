-- Prism content database health check / inactivity prevention.
-- Apply in the Prism project's Supabase SQL Editor as postgres.
-- Uses Supabase Cron directly; no frontend polling, HTTP endpoint or API keys.
-- The Free plan may still pause low-activity projects:
-- https://supabase.com/docs/guides/platform/free-project-pausing

begin;

create extension if not exists pg_cron;

create schema if not exists prism_ops;
revoke all on schema prism_ops from public, anon, authenticated;

create or replace function prism_ops.check_content_health()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- Check the actual public interview catalog, without reading user data.
  if not exists (select 1 from public.categories limit 1)
     or not exists (select 1 from public.sections limit 1)
     or not exists (select 1 from public.questions limit 1) then
    raise exception 'Prism interview catalog is empty or incomplete';
  end if;
end;
$$;

revoke all on function prism_ops.check_content_health()
  from public, anon, authenticated;

-- Test before registering the job. A named schedule can be reapplied safely.
-- Fresh databases run migrations before the seed, so an empty catalog must not
-- abort migration replay. The scheduled check still detects empty/incomplete data.
-- Existing deployment's exact SQL is preserved in ../keepalive.sql.
do $bootstrap$
begin
  if exists (select 1 from public.categories limit 1)
     or exists (select 1 from public.sections limit 1)
     or exists (select 1 from public.questions limit 1) then
    perform prism_ops.check_content_health();
  end if;
end;
$bootstrap$;

select cron.schedule(
  'prism-content-health',
  '15 */6 * * *',
  'select prism_ops.check_content_health();'
);

commit;

-- Verify the schedule and its run history:
-- select jobid, jobname, schedule, active from cron.job
-- where jobname = 'prism-content-health';
-- select status, start_time, end_time, return_message
-- from cron.job_run_details where jobid = (
--   select jobid from cron.job where jobname = 'prism-content-health'
-- ) order by start_time desc limit 10;
-- Disable the schedule if it is no longer needed:
-- select cron.unschedule('prism-content-health');
