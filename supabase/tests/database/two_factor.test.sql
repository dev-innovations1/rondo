begin;

create extension if not exists pgtap with schema extensions;

select no_plan();

-- One company. Only the "ready" people have an authenticator app. --------------

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'owner@a.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'manager@a.test'),
  ('00000000-0000-0000-0000-0000000000a3', 'worker@a.test'),
  ('00000000-0000-0000-0000-0000000000a4', 'auditor@a.test'),
  ('00000000-0000-0000-0000-0000000000a5', 'ready-owner@a.test'),
  ('00000000-0000-0000-0000-0000000000a6', 'ready-worker@a.test'),
  ('00000000-0000-0000-0000-0000000000a7', 'unfinished-worker@a.test'),
  ('00000000-0000-0000-0000-0000000000c1', 'new@c.test');

insert into public.companies (id, name) values
  ('a0000000-0000-0000-0000-000000000000', 'Company A');

insert into public.branches (id, company_id, name) values
  ('a0000000-0000-0000-0000-0000000000f1', 'a0000000-0000-0000-0000-000000000000', 'A North');

insert into public.memberships (company_id, user_id, role)
select 'a0000000-0000-0000-0000-000000000000', id, role::public.member_role
from (values
  ('00000000-0000-0000-0000-0000000000a1'::uuid, 'owner'),
  ('00000000-0000-0000-0000-0000000000a2', 'manager'),
  ('00000000-0000-0000-0000-0000000000a3', 'worker'),
  ('00000000-0000-0000-0000-0000000000a4', 'auditor'),
  ('00000000-0000-0000-0000-0000000000a5', 'owner'),
  ('00000000-0000-0000-0000-0000000000a6', 'worker'),
  ('00000000-0000-0000-0000-0000000000a7', 'worker')
) as people (id, role);

insert into public.membership_branches (membership_id, branch_id, company_id)
select id, 'a0000000-0000-0000-0000-0000000000f1', company_id
from public.memberships
where company_id = 'a0000000-0000-0000-0000-000000000000' and role in ('manager', 'worker');

insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at) values
  (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a5', 'totp', 'verified', now(), now()),
  (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a6', 'totp', 'verified', now(), now()),
  (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a7', 'totp', 'unverified', now(), now());

create function pg_temp.sign_in(user_id text, aal text) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', user_id, 'role', 'authenticated', 'aal', aal)::text,
    true
  );
$$;

create function pg_temp.visible_rows() returns bigint language sql as $$
  select (select count(*) from public.companies)
    + (select count(*) from public.branches)
    + (select count(*) from public.memberships)
    + (select count(*) from public.membership_branches);
$$;

-- Signed out -------------------------------------------------------------------

set local role anon;

select throws_ok('select * from public.my_sign_in_state()', '42501', null, 'signed-out visitors cannot read the sign-in state');

-- Password only ----------------------------------------------------------------

set local role authenticated;

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a1', 'aal1');
select is(pg_temp.visible_rows(), 0::bigint, 'an owner without 2FA sees no company data');
select throws_ok(
  $$insert into public.branches (company_id, name) values ('a0000000-0000-0000-0000-000000000000', 'New')$$,
  '42501', null, 'an owner without 2FA cannot add a branch'
);
select is_empty($$update public.companies set name = 'X' returning id$$, 'an owner without 2FA cannot rename the company');
select is_empty($$delete from public.memberships returning id$$, 'an owner without 2FA cannot remove people');
select results_eq(
  'select * from public.my_sign_in_state()', $$values (true, false, true, false)$$,
  'an owner without 2FA is told to set it up'
);

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a2', 'aal1');
select is(pg_temp.visible_rows(), 0::bigint, 'a manager without 2FA sees no company data');

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a4', 'aal1');
select is(pg_temp.visible_rows(), 0::bigint, 'an auditor without 2FA sees no company data');

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a5', 'aal1');
select is(pg_temp.visible_rows(), 0::bigint, 'an owner who has not entered the code sees no company data');
select is((select count(*) from public.profiles), 1::bigint, 'and sees no colleagues');
select is_empty($$update public.profiles set full_name = 'X' returning id$$, 'and cannot edit their profile');
select throws_ok($$select public.create_company('X')$$, '42501', null, 'and cannot create a company');

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a6', 'aal1');
select is(pg_temp.visible_rows(), 0::bigint, 'a worker who turned 2FA on must enter the code too');

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a3', 'aal1');
select is((select count(*) from public.branches), 1::bigint, 'a worker without 2FA sees their branch');
select results_eq(
  'select * from public.my_sign_in_state()', $$values (true, false, false, false)$$,
  'a worker does not have to set 2FA up'
);

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a7', 'aal1');
select is((select count(*) from public.branches), 1::bigint, 'starting the 2FA setup without finishing it locks nobody out');

-- A token without the claim counts as password only.
select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a5', null);
select is(pg_temp.visible_rows(), 0::bigint, 'a token without a level gets no access');

-- Password and code ------------------------------------------------------------

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a5', 'aal2');
select is((select count(*) from public.companies), 1::bigint, 'an owner who entered the code sees the company');
select is((select count(*) from public.memberships), 7::bigint, 'and everyone in it');
select isnt_empty($$update public.profiles set full_name = 'Ready' where id = '00000000-0000-0000-0000-0000000000a5' returning id$$, 'and edits their profile');

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a6', 'aal2');
select is((select count(*) from public.branches), 1::bigint, 'a worker who entered the code sees their branch');

-- A new user -------------------------------------------------------------------

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000c1', 'aal1');
select results_eq(
  'select * from public.my_sign_in_state()', $$values (false, false, false, false)$$,
  'a new user has no company yet'
);
select lives_ok($$select public.create_company('Company C')$$, 'a new user creates a company before setting up 2FA');
select results_eq(
  'select * from public.my_sign_in_state()', $$values (true, false, true, false)$$,
  'and must then set 2FA up'
);
select is(pg_temp.visible_rows(), 0::bigint, 'and sees no company data until they do');

select * from finish();

rollback;
