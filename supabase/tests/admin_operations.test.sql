-- Synthetic local test only; never run against the hosted production project.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions, pg_catalog;
select plan(24);

insert into auth.users(id,aud,role,email)
values ('33333333-aaaa-4000-8000-333333333333','authenticated','authenticated','prism-fixture-admin@example.invalid'),
       ('44444444-bbbb-4000-8000-444444444444','authenticated','authenticated','prism-fixture-learner@example.invalid');
update public.profiles set role='admin' where id='33333333-aaaa-4000-8000-333333333333';
insert into public.categories(id,title,color,description)
values ('__prism_admin_test_cat','Synthetic admin test','#000000','Fixture'),
       ('__prism_admin_test_other_cat','Synthetic second category','#000000','Fixture');
insert into public.sections(id,category_id,title)
values ('__prism_admin_test_sec','__prism_admin_test_cat','Fixture section');
insert into public.questions(id,category_id,section_id,question,answer,sort_order)
values ('__prism_admin_test_q1','__prism_admin_test_cat','__prism_admin_test_sec','Fixture A','Test',0),
       ('__prism_admin_test_q2','__prism_admin_test_cat','__prism_admin_test_sec','Fixture B','Test',1);

select throws_ok($$insert into public.questions(id,category_id,section_id,question,answer)
values ('__prism_admin_test_invalid','__prism_admin_test_other_cat','__prism_admin_test_sec','Test','Test')$$,
  '23503', 'insert or update on table "questions" violates foreign key constraint "questions_section_category_fkey"',
  'Question cannot point at a section of another category');
set local role authenticated;
set local request.jwt.claim.sub = '44444444-bbbb-4000-8000-444444444444';
set local request.jwt.claims = '{"sub":"44444444-bbbb-4000-8000-444444444444","role":"authenticated"}';
select throws_ok($$select public.admin_reorder('questions','__prism_admin_test_sec',
  array['__prism_admin_test_q1','__prism_admin_test_q2'],array['__prism_admin_test_q2','__prism_admin_test_q1'])$$,
  '42501', 'Admin role required', 'Learner cannot reorder catalog');
select throws_ok($$select public.admin_preview_delete('question','__prism_admin_test_q1')$$,
  '42501', 'Admin role required', 'Learner cannot preview deletion');
select throws_ok($$select public.admin_delete_checked('question','__prism_admin_test_q1','invalid')$$,
  '42501', 'Admin role required', 'Learner cannot delete through checked RPC');
select ok(not has_table_privilege('authenticated','public.questions','DELETE'),
  'Direct API catalog delete is not available to authenticated users');
select ok(not has_function_privilege('authenticated','public.admin_count_dependents(text[])','EXECUTE'),
  'Legacy potentially exposed count function is retired');
select ok(not has_function_privilege('authenticated','public.reserve_admin_ai_quota(uuid)','EXECUTE'),
  'Browser cannot reserve AI quota on behalf of another user');

set local request.jwt.claim.sub = '33333333-aaaa-4000-8000-333333333333';
set local request.jwt.claims = '{"sub":"33333333-aaaa-4000-8000-333333333333","role":"authenticated"}';
select lives_ok($$select public.admin_reorder('questions','__prism_admin_test_sec',
  array['__prism_admin_test_q1','__prism_admin_test_q2'],array['__prism_admin_test_q2','__prism_admin_test_q1'])$$,
  'Admin can reverse complete sibling group');
select is((select array_agg(id order by sort_order,id)::text from public.questions
  where section_id='__prism_admin_test_sec'), '{__prism_admin_test_q2,__prism_admin_test_q1}',
  'Sibling order persisted atomically');
select throws_ok($$select public.admin_reorder('questions','__prism_admin_test_sec',
  array['__prism_admin_test_q1','__prism_admin_test_q2'],array['__prism_admin_test_q1','__prism_admin_test_q2'])$$,
  '40001', 'Content order changed. Reload and retry.', 'Stale sibling order cannot overwrite a newer reorder');
select throws_ok($$select public.admin_reorder('questions','__prism_admin_test_sec',
  array['__prism_admin_test_q2','__prism_admin_test_q1'],array['__prism_admin_test_q1','__prism_admin_test_q1'])$$,
  '22023', 'Invalid sibling order', 'Duplicate sibling IDs rejected');
select is((public.admin_preview_delete('question','__prism_admin_test_q1')->>'notes')::bigint, 0::bigint,
  'Fresh preview counts no notes');
select set_config('prism_test.delete_revision', public.admin_preview_delete('question','__prism_admin_test_q1')->>'revision', true);
reset role;
insert into public.user_notes(user_id,question_id,note)
values ('44444444-bbbb-4000-8000-444444444444','__prism_admin_test_q1','Synthetic row added after preview');

set local role authenticated;
select throws_ok($$select public.admin_delete_checked('question','__prism_admin_test_q1',
  current_setting('prism_test.delete_revision'))$$,'40001',
  'Deletion impact changed. Review the updated counts before retrying.',
  'Stale deletion preview rejects changed blast radius');
select is((public.admin_preview_delete('question','__prism_admin_test_q1')->>'notes')::bigint, 1::bigint,
  'Refreshed preview counts the new note');
select lives_ok($$select public.admin_delete_checked('question','__prism_admin_test_q1',
  public.admin_preview_delete('question','__prism_admin_test_q1')->>'revision')$$,
  'Admin can confirm current impact');
select is((select count(*) from public.questions where id='__prism_admin_test_q1'),0::bigint,
  'Confirmed question was deleted');
select lives_ok($$update public.sections set category_id='__prism_admin_test_other_cat' where id='__prism_admin_test_sec'$$,
  'Admin can move a section to another category');
select is((select category_id from public.questions where id='__prism_admin_test_q2'), '__prism_admin_test_other_cat',
  'Question category follows section move atomically');
reset role;
select is((select count(*) from public.user_notes where question_id='__prism_admin_test_q1'),0::bigint,
  'Checked deletion cascaded the expected synthetic note');

set local role service_role;
select is(public.reserve_admin_ai_quota('44444444-bbbb-4000-8000-444444444444')::text,'false',
  'Server quota refuses a non-admin identity');
select is(public.reserve_admin_ai_quota('33333333-aaaa-4000-8000-333333333333')::text,'true',
  'Server quota accepts a current admin within limits');
select ok(not has_function_privilege('anon','public.admin_preview_delete(text,text)','EXECUTE'),
  'Anonymous callers cannot preview private impacts');
reset role;
select ok(not has_table_privilege('authenticated','prism_ops.admin_audit','SELECT'), 'Browser cannot read internal admin audit');
select ok(exists (select 1 from prism_ops.admin_audit where actor_id='33333333-aaaa-4000-8000-333333333333' and entity_kind='questions' and operation='DELETE' and entity_id='__prism_admin_test_q1'), 'Checked deletion writes a private actor audit record');
select * from finish();
rollback;
