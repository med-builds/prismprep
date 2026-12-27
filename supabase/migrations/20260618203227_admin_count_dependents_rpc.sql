create or replace function public.admin_count_dependents(p_question_ids text[])
returns table (bookmarks bigint, notes bigint, revealed bigint, viewed bigint)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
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

revoke execute on function public.admin_count_dependents(text[]) from public, anon;
grant execute on function public.admin_count_dependents(text[]) to authenticated;
