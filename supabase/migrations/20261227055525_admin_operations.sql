-- Transactional admin content operations. Apply after the owner-scoped RLS migration.
-- Do not expose SECURITY DEFINER functions in the public API schema.
begin;
create schema if not exists prism_admin_private;
revoke all on schema prism_admin_private from public, anon, authenticated;
grant usage on schema prism_admin_private to authenticated;

create or replace function prism_admin_private.require_admin()
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') then
    raise exception 'Admin role required' using errcode = '42501';
  end if;
end;
$$;
revoke all on function prism_admin_private.require_admin() from public, anon, authenticated;

-- A caller supplies the complete sibling group and the order they observed.
-- Compare-and-swap avoids silently overwriting another administrator's concurrent changes.
create or replace function public.admin_reorder(p_table text, p_parent_id text, p_expected_ids text[], p_ordered_ids text[])
returns void
language plpgsql security invoker set search_path = '' set lock_timeout = '3s' as $$
declare
  actual_ids text[];
begin
  if not exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') then
    raise exception 'Admin role required' using errcode = '42501';
  end if;
  if p_table not in ('categories','sections','questions') or p_table is null
     or p_expected_ids is null or p_ordered_ids is null or cardinality(p_expected_ids) <> cardinality(p_ordered_ids)
     or exists (select 1 from unnest(p_ordered_ids) id where id is null)
     or cardinality(p_ordered_ids) <> (select count(distinct id) from unnest(p_ordered_ids) id)
     or not (p_expected_ids @> p_ordered_ids and p_expected_ids <@ p_ordered_ids) then
    raise exception 'Invalid sibling order' using errcode = '22023';
  end if;
  -- All reorders cooperate with other writes, not only other RPC invocations.
  case p_table
    when 'categories' then
      if p_parent_id is not null then raise exception 'Categories have no parent' using errcode = '22023'; end if;
      lock table public.categories in share row exclusive mode;
      select coalesce(array_agg(id order by sort_order,id),array[]::text[]) into actual_ids from public.categories;
    when 'sections' then
      if p_parent_id is null then raise exception 'Missing category' using errcode = '22023'; end if;
      lock table public.sections in share row exclusive mode;
      select coalesce(array_agg(id order by sort_order,id),array[]::text[]) into actual_ids from public.sections where category_id=p_parent_id;
    when 'questions' then
      if p_parent_id is null then raise exception 'Missing section' using errcode = '22023'; end if;
      lock table public.questions in share row exclusive mode;
      select coalesce(array_agg(id order by sort_order,id),array[]::text[]) into actual_ids from public.questions where section_id=p_parent_id;
  end case;
  if actual_ids is distinct from p_expected_ids then
    raise exception 'Content order changed. Reload and retry.' using errcode = '40001';
  end if;
  case p_table
    when 'categories' then
      update public.categories t set sort_order=(u.ordinality-1)::integer from unnest(p_ordered_ids) with ordinality as u(id,ordinality) where t.id=u.id and t.sort_order is distinct from (u.ordinality-1)::integer;
    when 'sections' then
      update public.sections t set sort_order=(u.ordinality-1)::integer from unnest(p_ordered_ids) with ordinality as u(id,ordinality) where t.id=u.id and t.category_id=p_parent_id and t.sort_order is distinct from (u.ordinality-1)::integer;
    when 'questions' then
      update public.questions t set sort_order=(u.ordinality-1)::integer from unnest(p_ordered_ids) with ordinality as u(id,ordinality) where t.id=u.id and t.section_id=p_parent_id and t.sort_order is distinct from (u.ordinality-1)::integer;
  end case;
end;
$$;
revoke all on function public.admin_reorder(text,text,text[],text[]) from public, anon, authenticated;
grant execute on function public.admin_reorder(text,text,text[],text[]) to authenticated;

-- Counts reflect the actual FK cascade (including a question linked by either
-- category_id or a section in that category). No personal row content is returned.
create or replace function prism_admin_private.preview_delete(p_kind text,p_id text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  target_label text;
  section_ids text[] := array[]::text[];
  question_ids text[] := array[]::text[];
  affected jsonb;
begin
  perform prism_admin_private.require_admin();
  case p_kind
    when 'category' then
      select title into target_label from public.categories where id=p_id;
      select coalesce(array_agg(id order by id),array[]::text[]) into section_ids from public.sections where category_id=p_id;
      select coalesce(array_agg(id order by id),array[]::text[]) into question_ids from public.questions where category_id=p_id or section_id=any(section_ids);
    when 'section' then
      select title into target_label from public.sections where id=p_id;
      select coalesce(array_agg(id order by id),array[]::text[]) into question_ids from public.questions where section_id=p_id;
    when 'question' then
      select question into target_label from public.questions where id=p_id;
      question_ids := array[p_id];
    else raise exception 'Invalid content type' using errcode = '22023';
  end case;
  if target_label is null then raise exception 'Content no longer exists' using errcode = 'P0002'; end if;
  affected := jsonb_build_object(
    'sections',cardinality(section_ids),
    'questions',case when p_kind='question' then 0 else cardinality(question_ids) end,
    'bookmarks',(select count(*) from public.user_bookmarks where question_id=any(question_ids)),
    'notes',(select count(*) from public.user_notes where question_id=any(question_ids)),
    'revealed',(select count(*) from public.user_revealed where question_id=any(question_ids)),
    'viewed',(select count(*) from public.user_viewed where question_id=any(question_ids))
  );
  return affected || jsonb_build_object('revision',md5(jsonb_build_array(p_kind,p_id,target_label,section_ids,question_ids,affected)::text));
end;
$$;
revoke all on function prism_admin_private.preview_delete(text,text) from public, anon, authenticated;
grant execute on function prism_admin_private.preview_delete(text,text) to authenticated;

create or replace function public.admin_preview_delete(p_kind text,p_id text)
returns jsonb language sql security invoker set search_path = '' as $$
  select prism_admin_private.preview_delete(p_kind,p_id);
$$;
revoke all on function public.admin_preview_delete(text,text) from public, anon, authenticated;
grant execute on function public.admin_preview_delete(text,text) to authenticated;

create or replace function prism_admin_private.delete_checked(p_kind text,p_id text,p_revision text)
returns void language plpgsql security definer set search_path = '' set lock_timeout = '3s' as $$
declare
  current_impact jsonb;
begin
  perform prism_admin_private.require_admin();
  -- Lock every relation participating in the cascade before rechecking impact.
  -- This blocks concurrent inserts/deletes briefly and prevents newly added
  -- content or user progress from slipping between confirmation and deletion.
  lock table public.categories,public.sections,public.questions,
    public.user_bookmarks,public.user_notes,public.user_revealed,public.user_viewed
    in share row exclusive mode;
  current_impact := prism_admin_private.preview_delete(p_kind,p_id);
  if p_revision is null or current_impact->>'revision' is distinct from p_revision then
    raise exception 'Deletion impact changed. Review the updated counts before retrying.' using errcode = '40001';
  end if;
  case p_kind
    when 'category' then delete from public.categories where id=p_id;
    when 'section' then delete from public.sections where id=p_id;
    when 'question' then delete from public.questions where id=p_id;
    else raise exception 'Invalid content type' using errcode = '22023';
  end case;
end;
$$;
revoke all on function prism_admin_private.delete_checked(text,text,text) from public, anon, authenticated;
grant execute on function prism_admin_private.delete_checked(text,text,text) to authenticated;

create or replace function public.admin_delete_checked(p_kind text,p_id text,p_revision text)
returns void language sql security invoker set search_path = '' as $$
  select prism_admin_private.delete_checked(p_kind,p_id,p_revision);
$$;
revoke all on function public.admin_delete_checked(text,text,text) from public, anon, authenticated;
grant execute on function public.admin_delete_checked(text,text,text) to authenticated;
-- Retire the legacy public SECURITY DEFINER count RPC from browser use.
revoke execute on function public.admin_count_dependents(text[]) from authenticated, anon, public;
-- Enforce checked deletion as the only browser-accessible deletion path.
revoke delete on public.categories,public.sections,public.questions from authenticated,anon;
commit;
