-- Reconcile the catalog's existing live public-read policies (which were
-- missing from migration history), grant only the required API operations,
-- and harden the signup trigger's search path.
do $migration$
declare
  t text;
begin
  foreach t in array array['categories', 'sections', 'questions'] loop
    if not exists (
      select 1 from pg_catalog.pg_policies
      where schemaname = 'public' and tablename = t
        and policyname = 'Anyone can read ' || t
    ) then
      execute format('create policy %I on public.%I for select to anon, authenticated using (true)',
        'Anyone can read ' || t, t);
    else
      execute format('alter policy %I on public.%I to anon, authenticated using (true)',
        'Anyone can read ' || t, t);
    end if;
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select on public.%I to anon', t);
    -- Direct DELETE was revoked by admin_operations; never restore that grant.
    execute format('revoke delete, truncate, references, trigger on public.%I from authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
  end loop;
  foreach t in array array['user_bookmarks', 'user_notes', 'user_revealed', 'user_viewed'] loop
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end;
$migration$;

revoke all on public.profiles from anon;
revoke insert, update, delete, truncate, references, trigger on public.profiles from authenticated;
grant select on public.profiles to authenticated;
alter function public.handle_new_user() set search_path = '';
