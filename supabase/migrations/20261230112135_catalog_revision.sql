-- A public, read-only fingerprint of the same RLS-scoped catalogue served by PostgREST.
-- No revision table, triggers, privileged reads, or changes to learner data.
create function public.catalog_revision()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
    pg_catalog.jsonb_build_array(
      (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(c) order by c.id), '[]'::jsonb) from public.categories c),
      (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(s) order by s.id), '[]'::jsonb) from public.sections s),
      (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(q) order by q.id), '[]'::jsonb) from public.questions q)
    )::text, 'UTF8')), 'hex');
$$;
revoke execute on function public.catalog_revision() from public;
grant execute on function public.catalog_revision() to anon, authenticated;
