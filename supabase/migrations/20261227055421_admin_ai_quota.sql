-- Atomic, service-role-only quota reservation for the admin-ai Edge Function.
-- No credentials are stored here. Direct browser calls are denied.
begin;
create schema if not exists prism_ops;
revoke all on schema prism_ops from public, anon, authenticated;
grant usage on schema prism_ops to service_role;

create table if not exists prism_ops.ai_quota (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null,
  window_count integer not null check (window_count >= 0),
  quota_day date not null,
  daily_count integer not null check (daily_count >= 0)
);
alter table prism_ops.ai_quota enable row level security;
revoke all on prism_ops.ai_quota from public, anon, authenticated;
grant select, insert, update on prism_ops.ai_quota to service_role;

create or replace function public.reserve_admin_ai_quota(p_user_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_day date := (v_now at time zone 'UTC')::date;
  v_quota prism_ops.ai_quota%rowtype;
begin
  -- Re-check the current database role assignment just before consuming quota.
  if not exists (select 1 from public.profiles where id = p_user_id and role = 'admin') then
    return false;
  end if;

  -- Serialize reservations globally so concurrent Edge instances cannot overspend.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('prism-admin-ai-quota'));
  if (select coalesce(sum(daily_count), 0) from prism_ops.ai_quota where quota_day = v_day) >= 50 then
    return false;
  end if;

  select * into v_quota from prism_ops.ai_quota where user_id = p_user_id;
  if found then
    if v_quota.quota_day <> v_day then
      v_quota.daily_count := 0;
      v_quota.quota_day := v_day;
    end if;
    if v_quota.window_start <= v_now - interval '1 minute' then
      v_quota.window_count := 0;
      v_quota.window_start := v_now;
    end if;
    if v_quota.window_count >= 6 or v_quota.daily_count >= 20 then
      return false;
    end if;
    update prism_ops.ai_quota set window_start = v_quota.window_start,
      window_count = v_quota.window_count + 1,
      quota_day = v_quota.quota_day, daily_count = v_quota.daily_count + 1
    where user_id = p_user_id;
  else
    insert into prism_ops.ai_quota values (p_user_id, v_now, 1, v_day, 1);
  end if;
  return true;
end;
$$;
revoke all on function public.reserve_admin_ai_quota(uuid) from public, anon, authenticated;
grant execute on function public.reserve_admin_ai_quota(uuid) to service_role;
commit;
