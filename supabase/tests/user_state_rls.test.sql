-- Run against an isolated local Supabase instance: supabase test db.
-- Synthetic users/content only; rollback keeps all fixtures out of the database.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions, pg_catalog;
select plan(56);

-- SECURITY INVOKER assertion helper measures row counts under the test role,
-- not the superuser that creates the transaction fixtures.
create function public.__prism_rls_test_affected(p_sql text)
returns bigint language plpgsql security invoker set search_path = '' as $$
declare affected bigint;
begin
  execute p_sql;
  get diagnostics affected = row_count;
  return affected;
end;
$$;
grant execute on function public.__prism_rls_test_affected(text) to authenticated;


insert into auth.users(id,aud,role,email)
values ('11111111-aaaa-4000-8000-111111111111','authenticated','authenticated','prism-fixture-a@example.invalid'),
       ('22222222-bbbb-4000-8000-222222222222','authenticated','authenticated','prism-fixture-b@example.invalid');
insert into public.categories(id,title,color,description)
values ('__prism_rls_test_cat','Synthetic RLS test','#000000','Fixture');
insert into public.sections(id,category_id,title)
values ('__prism_rls_test_sec','__prism_rls_test_cat','Fixture section');
insert into public.questions(id,category_id,section_id,question,answer)
values ('__prism_rls_test_q1','__prism_rls_test_cat','__prism_rls_test_sec','Fixture A','Test'),
       ('__prism_rls_test_q2','__prism_rls_test_cat','__prism_rls_test_sec','Fixture B','Test');

insert into public.user_bookmarks(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q1'), ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q1');
insert into public.user_notes(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q1'), ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q1');
insert into public.user_revealed(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q1'), ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q1');
insert into public.user_viewed(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q1'), ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q1');

set local role authenticated;
set local request.jwt.claim.sub = '11111111-aaaa-4000-8000-111111111111';
set local request.jwt.claims = '{"sub":"11111111-aaaa-4000-8000-111111111111","role":"authenticated"}';

select is((select count(*) from public.user_bookmarks where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_bookmarks: authenticated A sees only its own fixture');
select is((select count(*) from public.user_bookmarks where user_id='22222222-bbbb-4000-8000-222222222222'), 0::bigint,
  'user_bookmarks: authenticated A cannot see B');
select lives_ok($$insert into public.user_bookmarks(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q2')$$,
  'user_bookmarks: own insert allowed');
select throws_ok($$insert into public.user_bookmarks(user_id,question_id) values ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q2')$$,
  '42501', 'new row violates row-level security policy for table "user_bookmarks"', 'user_bookmarks: foreign-owner insert denied');
select is(public.__prism_rls_test_affected($$update public.user_bookmarks set question_id=question_id where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q1'$$), 1::bigint,
  'user_bookmarks: own update allowed');
select is(public.__prism_rls_test_affected($$update public.user_bookmarks set question_id=question_id where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_bookmarks: foreign-owner update affects no rows');
select throws_ok($$update public.user_bookmarks set user_id='22222222-bbbb-4000-8000-222222222222' where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$,
  '42501', 'new row violates row-level security policy for table "user_bookmarks"', 'user_bookmarks: owner reassignment denied');
select is(public.__prism_rls_test_affected($$delete from public.user_bookmarks where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_bookmarks: foreign-owner delete affects no rows');
select is(public.__prism_rls_test_affected($$delete from public.user_bookmarks where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$), 1::bigint,
  'user_bookmarks: own delete allowed');

select is((select count(*) from public.user_notes where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_notes: authenticated A sees only its own fixture');
select is((select count(*) from public.user_notes where user_id='22222222-bbbb-4000-8000-222222222222'), 0::bigint,
  'user_notes: authenticated A cannot see B');
select lives_ok($$insert into public.user_notes(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q2')$$,
  'user_notes: own insert allowed');
select throws_ok($$insert into public.user_notes(user_id,question_id) values ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q2')$$,
  '42501', 'new row violates row-level security policy for table "user_notes"', 'user_notes: foreign-owner insert denied');
select is(public.__prism_rls_test_affected($$update public.user_notes set question_id=question_id where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q1'$$), 1::bigint,
  'user_notes: own update allowed');
select is(public.__prism_rls_test_affected($$update public.user_notes set question_id=question_id where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_notes: foreign-owner update affects no rows');
select throws_ok($$update public.user_notes set user_id='22222222-bbbb-4000-8000-222222222222' where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$,
  '42501', 'new row violates row-level security policy for table "user_notes"', 'user_notes: owner reassignment denied');
select is(public.__prism_rls_test_affected($$delete from public.user_notes where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_notes: foreign-owner delete affects no rows');
select is(public.__prism_rls_test_affected($$delete from public.user_notes where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$), 1::bigint,
  'user_notes: own delete allowed');

select is((select count(*) from public.user_revealed where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_revealed: authenticated A sees only its own fixture');
select is((select count(*) from public.user_revealed where user_id='22222222-bbbb-4000-8000-222222222222'), 0::bigint,
  'user_revealed: authenticated A cannot see B');
select lives_ok($$insert into public.user_revealed(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q2')$$,
  'user_revealed: own insert allowed');
select throws_ok($$insert into public.user_revealed(user_id,question_id) values ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q2')$$,
  '42501', 'new row violates row-level security policy for table "user_revealed"', 'user_revealed: foreign-owner insert denied');
select is(public.__prism_rls_test_affected($$update public.user_revealed set question_id=question_id where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q1'$$), 1::bigint,
  'user_revealed: own update allowed');
select is(public.__prism_rls_test_affected($$update public.user_revealed set question_id=question_id where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_revealed: foreign-owner update affects no rows');
select throws_ok($$update public.user_revealed set user_id='22222222-bbbb-4000-8000-222222222222' where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$,
  '42501', 'new row violates row-level security policy for table "user_revealed"', 'user_revealed: owner reassignment denied');
select is(public.__prism_rls_test_affected($$delete from public.user_revealed where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_revealed: foreign-owner delete affects no rows');
select is(public.__prism_rls_test_affected($$delete from public.user_revealed where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$), 1::bigint,
  'user_revealed: own delete allowed');

select is((select count(*) from public.user_viewed where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_viewed: authenticated A sees only its own fixture');
select is((select count(*) from public.user_viewed where user_id='22222222-bbbb-4000-8000-222222222222'), 0::bigint,
  'user_viewed: authenticated A cannot see B');
select lives_ok($$insert into public.user_viewed(user_id,question_id) values ('11111111-aaaa-4000-8000-111111111111','__prism_rls_test_q2')$$,
  'user_viewed: own insert allowed');
select throws_ok($$insert into public.user_viewed(user_id,question_id) values ('22222222-bbbb-4000-8000-222222222222','__prism_rls_test_q2')$$,
  '42501', 'new row violates row-level security policy for table "user_viewed"', 'user_viewed: foreign-owner insert denied');
select is(public.__prism_rls_test_affected($$update public.user_viewed set question_id=question_id where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q1'$$), 1::bigint,
  'user_viewed: own update allowed');
select is(public.__prism_rls_test_affected($$update public.user_viewed set question_id=question_id where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_viewed: foreign-owner update affects no rows');
select throws_ok($$update public.user_viewed set user_id='22222222-bbbb-4000-8000-222222222222' where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$,
  '42501', 'new row violates row-level security policy for table "user_viewed"', 'user_viewed: owner reassignment denied');
select is(public.__prism_rls_test_affected($$delete from public.user_viewed where user_id='22222222-bbbb-4000-8000-222222222222' and question_id='__prism_rls_test_q1'$$), 0::bigint,
  'user_viewed: foreign-owner delete affects no rows');
select is(public.__prism_rls_test_affected($$delete from public.user_viewed where user_id='11111111-aaaa-4000-8000-111111111111' and question_id='__prism_rls_test_q2'$$), 1::bigint,
  'user_viewed: own delete allowed');

set local request.jwt.claim.sub = '22222222-bbbb-4000-8000-222222222222';
set local request.jwt.claims = '{"sub":"22222222-bbbb-4000-8000-222222222222","role":"authenticated"}';
select is((select count(*) from public.user_bookmarks where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_bookmarks: authenticated B still owns one unchanged fixture');
select is((select count(*) from public.user_bookmarks where user_id='11111111-aaaa-4000-8000-111111111111'), 0::bigint,
  'user_bookmarks: authenticated B cannot see A');
select is((select count(*) from public.user_notes where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_notes: authenticated B still owns one unchanged fixture');
select is((select count(*) from public.user_notes where user_id='11111111-aaaa-4000-8000-111111111111'), 0::bigint,
  'user_notes: authenticated B cannot see A');
select is((select count(*) from public.user_revealed where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_revealed: authenticated B still owns one unchanged fixture');
select is((select count(*) from public.user_revealed where user_id='11111111-aaaa-4000-8000-111111111111'), 0::bigint,
  'user_revealed: authenticated B cannot see A');
select is((select count(*) from public.user_viewed where question_id='__prism_rls_test_q1'), 1::bigint,
  'user_viewed: authenticated B still owns one unchanged fixture');
select is((select count(*) from public.user_viewed where user_id='11111111-aaaa-4000-8000-111111111111'), 0::bigint,
  'user_viewed: authenticated B cannot see A');
select is((select count(*) from public.profiles where id='11111111-aaaa-4000-8000-111111111111'),0::bigint,
  'authenticated B cannot see the profile of A');
select is((select count(*) from public.profiles where id='22222222-bbbb-4000-8000-222222222222'),1::bigint,
  'authenticated B can see their own profile');

reset role;
set local role anon;
set local request.jwt.claim.sub = '';
set local request.jwt.claims = '{"role":"anon"}';

select ok(not has_table_privilege('anon','public.user_bookmarks','SELECT'), 'user_bookmarks: anon has no SELECT privilege');
select ok(not has_table_privilege('anon','public.user_bookmarks','INSERT, UPDATE, DELETE'), 'user_bookmarks: anon has no write privilege');
select ok(not has_table_privilege('anon','public.user_notes','SELECT'), 'user_notes: anon has no SELECT privilege');
select ok(not has_table_privilege('anon','public.user_notes','INSERT, UPDATE, DELETE'), 'user_notes: anon has no write privilege');
select ok(not has_table_privilege('anon','public.user_revealed','SELECT'), 'user_revealed: anon has no SELECT privilege');
select ok(not has_table_privilege('anon','public.user_revealed','INSERT, UPDATE, DELETE'), 'user_revealed: anon has no write privilege');
select ok(not has_table_privilege('anon','public.user_viewed','SELECT'), 'user_viewed: anon has no SELECT privilege');
select ok(not has_table_privilege('anon','public.user_viewed','INSERT, UPDATE, DELETE'), 'user_viewed: anon has no write privilege');
select is((select count(*) from public.questions where id='__prism_rls_test_q1'),1::bigint,
  'anon can read publicly listed interview content');
select ok(not has_table_privilege('anon','public.profiles','SELECT'), 'anon cannot read user profiles');

reset role;
select * from finish();
rollback;
