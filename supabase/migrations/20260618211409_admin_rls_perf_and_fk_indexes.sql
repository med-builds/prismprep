-- Missing indexes: question_id is only the 2nd column of each composite PK,
-- so it can't be used efficiently by the new cascade FKs or admin_count_dependents.
create index if not exists user_bookmarks_question_id_idx on public.user_bookmarks (question_id);
create index if not exists user_notes_question_id_idx on public.user_notes (question_id);
create index if not exists user_revealed_question_id_idx on public.user_revealed (question_id);
create index if not exists user_viewed_question_id_idx on public.user_viewed (question_id);

-- RLS hardening: explicit TO authenticated (skip policy evaluation entirely for anon),
-- and wrap auth.uid() as (select auth.uid()) so the planner caches it as an initplan
-- instead of re-evaluating per row.
drop policy "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

drop policy "Admins manage sections" on public.sections;
create policy "Admins manage sections" on public.sections for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

drop policy "Admins manage questions" on public.questions;
create policy "Admins manage questions" on public.questions for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

create or replace function public.admin_count_dependents(p_question_ids text[])
returns table (bookmarks bigint, notes bigint, revealed bigint, viewed bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') then
    raise exception insufficient_privilege using message = 'admin role required';
  end if;
  return query
  select
    (select count(*) from public.user_bookmarks where question_id = any(p_question_ids)),
    (select count(*) from public.user_notes where question_id = any(p_question_ids)),
    (select count(*) from public.user_revealed where question_id = any(p_question_ids)),
    (select count(*) from public.user_viewed where question_id = any(p_question_ids));
end;
$$;
