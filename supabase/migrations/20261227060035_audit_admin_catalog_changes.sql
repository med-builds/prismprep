create table if not exists prism_ops.admin_audit (
  id bigint generated always as identity primary key,
  actor_id uuid not null,
  entity_kind text not null check (entity_kind in ('categories','sections','questions')),
  entity_id text not null,
  operation text not null check (operation in ('INSERT','UPDATE','DELETE')),
  occurred_at timestamptz not null default now()
);
alter table prism_ops.admin_audit enable row level security;
revoke all on prism_ops.admin_audit from public, anon, authenticated;
create index if not exists admin_audit_actor_time_idx on prism_ops.admin_audit (actor_id, occurred_at desc);
create or replace function prism_ops.audit_catalog_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is not null and exists (select 1 from public.profiles where id=actor and role='admin') then
    insert into prism_ops.admin_audit(actor_id,entity_kind,entity_id,operation)
      values (actor,TG_TABLE_NAME,case when TG_OP='DELETE' then old.id else new.id end,TG_OP);
  end if;
  return null;
end;
$$;
revoke all on function prism_ops.audit_catalog_change() from public, anon, authenticated;
create trigger audit_categories after insert or update or delete on public.categories for each row execute function prism_ops.audit_catalog_change();
create trigger audit_sections after insert or update or delete on public.sections for each row execute function prism_ops.audit_catalog_change();
create trigger audit_questions after insert or update or delete on public.questions for each row execute function prism_ops.audit_catalog_change();
