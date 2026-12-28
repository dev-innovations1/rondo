begin;

create extension if not exists pgtap with schema extensions;

select no_plan();

-- Fixtures: two companies that must never see each other ----------------------

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'owner@a.test', '{"full_name": "Owner A"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'manager@a.test', '{"full_name": "Manager A"}'),
  ('00000000-0000-0000-0000-0000000000a3', 'worker@a.test', '{"full_name": "Worker A"}'),
  ('00000000-0000-0000-0000-0000000000a4', 'auditor@a.test', '{"full_name": "Auditor A"}'),
  ('00000000-0000-0000-0000-0000000000b1', 'owner@b.test', '{"full_name": "Owner B"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'new@c.test', null);

insert into public.companies (id, name) values
  ('a0000000-0000-0000-0000-000000000000', 'Company A'),
  ('b0000000-0000-0000-0000-000000000000', 'Company B');

insert into public.branches (id, company_id, name) values
  ('a0000000-0000-0000-0000-0000000000f1', 'a0000000-0000-0000-0000-000000000000', 'A North'),
  ('a0000000-0000-0000-0000-0000000000f2', 'a0000000-0000-0000-0000-000000000000', 'A South'),
  ('b0000000-0000-0000-0000-0000000000f1', 'b0000000-0000-0000-0000-000000000000', 'B North');

insert into public.memberships (id, company_id, user_id, role) values
  ('a0000000-0000-0000-0000-0000000000e1', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a1', 'owner'),
  ('a0000000-0000-0000-0000-0000000000e2', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a2', 'manager'),
  ('a0000000-0000-0000-0000-0000000000e3', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a3', 'worker'),
  ('a0000000-0000-0000-0000-0000000000e4', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a4', 'auditor'),
  ('b0000000-0000-0000-0000-0000000000e1', 'b0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b1', 'owner');

insert into public.membership_branches (membership_id, branch_id, company_id) values
  ('a0000000-0000-0000-0000-0000000000e2', 'a0000000-0000-0000-0000-0000000000f1', 'a0000000-0000-0000-0000-000000000000'),
  ('a0000000-0000-0000-0000-0000000000e3', 'a0000000-0000-0000-0000-0000000000f2', 'a0000000-0000-0000-0000-000000000000');

create function pg_temp.sign_in(user_id text) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', user_id, 'role', 'authenticated', 'aal', 'aal2')::text,
    true
  );
$$;

-- Every table, including ones added later -------------------------------------

select is_empty(
  $$select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity$$,
  'every public table has RLS enabled'
);

select is(
  (select full_name from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  'Owner A', 'signing up creates a profile'
);

-- Links between companies are impossible even without RLS ---------------------

select throws_ok(
  $$insert into public.membership_branches (membership_id, branch_id, company_id) values
    ('a0000000-0000-0000-0000-0000000000e2', 'b0000000-0000-0000-0000-0000000000f1', 'a0000000-0000-0000-0000-000000000000')$$,
  '23503', null, 'a person cannot be assigned to another company''s branch'
);

-- Signed out ------------------------------------------------------------------

set local role anon;

select throws_ok('select * from public.companies', '42501', null, 'signed-out visitors cannot read companies');
select throws_ok('select * from public.profiles', '42501', null, 'signed-out visitors cannot read profiles');
select throws_ok($$select public.create_company('X')$$, '42501', null, 'signed-out visitors cannot create a company');

-- Owner of company A ----------------------------------------------------------

set local role authenticated;
select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a1');

select results_eq('select name from public.companies', array['Company A'], 'an owner sees only their company');
select results_eq('select name from public.branches order by name', array['A North', 'A South'], 'an owner sees all branches of their company only');
select is((select count(*) from public.memberships), 4::bigint, 'an owner sees only their company''s people');
select is((select count(*) from public.membership_branches), 2::bigint, 'an owner sees only their company''s assignments');
select is_empty($$select 1 from public.profiles where full_name = 'Owner B'$$, 'an owner cannot see people from another company');

select lives_ok(
  $$insert into public.branches (company_id, name) values ('a0000000-0000-0000-0000-000000000000', 'A West') returning id$$,
  'an owner adds a branch and gets it back'
);
select throws_ok(
  $$insert into public.branches (company_id, name) values ('a0000000-0000-0000-0000-000000000000', ' a west ')$$,
  '23505', null, 'branch names are unique in a company, ignoring case and spaces'
);
select throws_ok(
  $$insert into public.branches (company_id, name) values ('b0000000-0000-0000-0000-000000000000', 'Intruder')$$,
  '42501', null, 'an owner cannot add a branch to another company'
);
select is_empty(
  $$update public.branches set name = 'Hacked' where id = 'b0000000-0000-0000-0000-0000000000f1' returning id$$,
  'an owner cannot rename another company''s branch'
);
select is_empty(
  $$update public.companies set name = 'Hacked' where id = 'b0000000-0000-0000-0000-000000000000' returning id$$,
  'an owner cannot rename another company'
);
select is_empty(
  $$update public.memberships set role = 'worker' where company_id = 'b0000000-0000-0000-0000-000000000000' returning id$$,
  'an owner cannot change roles in another company'
);
select is_empty(
  $$delete from public.memberships where company_id = 'b0000000-0000-0000-0000-000000000000' returning id$$,
  'an owner cannot remove people from another company'
);
select throws_ok(
  $$insert into public.membership_branches (membership_id, branch_id, company_id) values
    ('b0000000-0000-0000-0000-0000000000e1', 'b0000000-0000-0000-0000-0000000000f1', 'b0000000-0000-0000-0000-000000000000')$$,
  '42501', null, 'an owner cannot assign branches in another company'
);
select throws_ok(
  $$update public.branches set company_id = 'b0000000-0000-0000-0000-000000000000'$$,
  '42501', null, 'a branch cannot be moved to another company'
);
select throws_ok(
  $$insert into public.memberships (company_id, user_id, role) values
    ('a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b1', 'worker')$$,
  '42501', null, 'an owner cannot add someone without an invitation'
);

select isnt_empty(
  $$update public.companies set name = 'Company A2' returning id$$,
  'an owner renames their company'
);
select isnt_empty(
  $$update public.memberships set role = 'auditor' where id = 'a0000000-0000-0000-0000-0000000000e3' returning id$$,
  'an owner changes a role'
);
select throws_ok(
  $$update public.memberships set role = 'worker' where id = 'a0000000-0000-0000-0000-0000000000e1'$$,
  '23514', null, 'the last owner cannot step down'
);
select throws_ok(
  $$delete from public.memberships where id = 'a0000000-0000-0000-0000-0000000000e1'$$,
  '23514', null, 'the last owner cannot be removed'
);
select isnt_empty(
  $$update public.memberships set role = 'worker' where id = 'a0000000-0000-0000-0000-0000000000e3' returning id$$,
  'an owner changes a role back'
);

-- Manager, worker and auditor of company A ------------------------------------

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a2');

select results_eq('select name from public.branches', array['A North'], 'a manager sees only their branch');
select throws_ok(
  $$insert into public.branches (company_id, name) values ('a0000000-0000-0000-0000-000000000000', 'Mine')$$,
  '42501', null, 'a manager cannot add a branch'
);
select is_empty(
  $$update public.memberships set role = 'owner' where user_id = '00000000-0000-0000-0000-0000000000a2' returning id$$,
  'a manager cannot make themselves owner'
);
select throws_ok(
  $$insert into public.membership_branches (membership_id, branch_id, company_id) values
    ('a0000000-0000-0000-0000-0000000000e2', 'a0000000-0000-0000-0000-0000000000f2', 'a0000000-0000-0000-0000-000000000000')$$,
  '42501', null, 'a manager cannot assign themselves another branch'
);

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a3');

select results_eq('select name from public.branches', array['A South'], 'a worker sees only their branch');
select is_empty($$update public.companies set name = 'Mine' returning id$$, 'a worker cannot rename the company');
select is_empty($$delete from public.memberships returning id$$, 'a worker cannot remove people');
select is_empty(
  $$update public.profiles set full_name = 'X' where id = '00000000-0000-0000-0000-0000000000a1' returning id$$,
  'a worker cannot edit a colleague''s profile'
);
select isnt_empty(
  $$update public.profiles set full_name = 'Worker A2' where id = '00000000-0000-0000-0000-0000000000a3' returning id$$,
  'a worker edits their own profile'
);

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a4');

select is((select count(*) from public.branches), 3::bigint, 'an auditor sees every branch of the company');
select is_empty($$update public.branches set name = 'X' returning id$$, 'an auditor cannot change branches');

-- Someone without a company ---------------------------------------------------

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000c1');

select is_empty('select 1 from public.companies', 'a new user sees no companies');
select results_eq('select id::text from public.profiles', array['00000000-0000-0000-0000-0000000000c1'], 'a new user sees only their own profile');
select throws_ok($$insert into public.companies (name) values ('Direct')$$, '42501', null, 'a company cannot be created without its owner');
select throws_ok($$select public.create_company('   ')$$, '23514', null, 'a company needs a name');
select lives_ok($$select public.create_company(' Company C ')$$, 'a new user creates a company');
select results_eq('select name from public.companies', array['Company C'], 'they see the new company, with a clean name');
select results_eq('select role::text from public.memberships', array['owner'], 'they are its owner');

-- Deleting a company ----------------------------------------------------------

reset role;

select lives_ok(
  $$delete from public.companies where id = 'a0000000-0000-0000-0000-000000000000'$$,
  'the last-owner rule does not block deleting a whole company'
);
select is_empty(
  $$select 1 from public.branches where company_id = 'a0000000-0000-0000-0000-000000000000'$$,
  'deleting a company deletes its branches'
);
select isnt_empty(
  $$select 1 from public.branches where company_id = 'b0000000-0000-0000-0000-000000000000'$$,
  'the other company keeps its branches'
);

select * from finish();

rollback;
