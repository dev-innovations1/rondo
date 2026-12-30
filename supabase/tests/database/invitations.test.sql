begin;

create extension if not exists pgtap with schema extensions;

select no_plan();

-- Two companies, and people who have no company yet ---------------------------

insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'owner@a.test', now(), '{"full_name": "Owner A"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'manager@a.test', now(), '{"full_name": "Manager A"}'),
  ('00000000-0000-0000-0000-0000000000a3', 'worker@a.test', now(), '{"full_name": "Worker A"}'),
  ('00000000-0000-0000-0000-0000000000a4', 'auditor@a.test', now(), '{"full_name": "Auditor A"}'),
  ('00000000-0000-0000-0000-0000000000b1', 'owner@b.test', now(), '{"full_name": "Owner B"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'new@c.test', now(), '{"full_name": "New"}'),
  ('00000000-0000-0000-0000-0000000000c2', 'stranger@c.test', now(), '{"full_name": "Stranger"}'),
  ('00000000-0000-0000-0000-0000000000c3', 'unconfirmed@c.test', null, '{"full_name": "Unconfirmed"}'),
  ('00000000-0000-0000-0000-0000000000c4', 'careful@c.test', now(), '{"full_name": "Careful"}');

insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at) values
  (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a1', 'totp', 'verified', now(), now()),
  (gen_random_uuid(), '00000000-0000-0000-0000-0000000000c4', 'totp', 'verified', now(), now());

insert into public.companies (id, name) values
  ('a0000000-0000-0000-0000-000000000000', 'Company A'),
  ('b0000000-0000-0000-0000-000000000000', 'Company B');

insert into public.branches (id, company_id, name, archived_at) values
  ('a0000000-0000-0000-0000-0000000000f1', 'a0000000-0000-0000-0000-000000000000', 'A North', null),
  ('a0000000-0000-0000-0000-0000000000f2', 'a0000000-0000-0000-0000-000000000000', 'A South', null),
  ('a0000000-0000-0000-0000-0000000000f3', 'a0000000-0000-0000-0000-000000000000', 'A Closed', now()),
  ('b0000000-0000-0000-0000-0000000000f1', 'b0000000-0000-0000-0000-000000000000', 'B North', null);

insert into public.memberships (id, company_id, user_id, role) values
  ('a0000000-0000-0000-0000-0000000000e1', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a1', 'owner'),
  ('a0000000-0000-0000-0000-0000000000e2', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a2', 'manager'),
  ('a0000000-0000-0000-0000-0000000000e3', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a3', 'worker'),
  ('a0000000-0000-0000-0000-0000000000e4', 'a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a4', 'auditor'),
  ('b0000000-0000-0000-0000-0000000000e1', 'b0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b1', 'owner');

insert into public.membership_branches (membership_id, branch_id, company_id) values
  ('a0000000-0000-0000-0000-0000000000e2', 'a0000000-0000-0000-0000-0000000000f1', 'a0000000-0000-0000-0000-000000000000'),
  ('a0000000-0000-0000-0000-0000000000e3', 'a0000000-0000-0000-0000-0000000000f2', 'a0000000-0000-0000-0000-000000000000');

create function pg_temp.sign_in(person text, aal text default 'aal2') returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object(
      'sub', '00000000-0000-0000-0000-0000000000' || person, 'role', 'authenticated', 'aal', aal
    )::text,
    true
  );
$$;

-- Finds an invitation also when the current person may not see it.
create function pg_temp.invitation(person_email text) returns uuid
language sql security definer as $$
  select id from public.invitations where email = person_email order by created_at desc, status limit 1;
$$;

-- Signed out -------------------------------------------------------------------

set local role anon;

select throws_ok('select * from public.invitations', '42501', null, 'signed-out visitors cannot read invitations');
select throws_ok('select * from public.my_invitations()', '42501', null, 'signed-out visitors have no invitations');
select throws_ok(
  $$select * from public.list_people('a0000000-0000-0000-0000-000000000000')$$,
  '42501', null, 'signed-out visitors cannot list people'
);

-- Who may invite ---------------------------------------------------------------

set local role authenticated;

select pg_temp.sign_in('a2');
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'owner')$$,
  '42501', null, 'a manager cannot invite'
);
select pg_temp.sign_in('a3');
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'owner')$$,
  '42501', null, 'a worker cannot invite'
);
select pg_temp.sign_in('a4');
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'owner')$$,
  '42501', null, 'an auditor cannot invite'
);
select pg_temp.sign_in('b1');
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'owner')$$,
  '42501', null, 'another company''s owner cannot invite'
);
select pg_temp.sign_in('a1', 'aal1');
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'owner')$$,
  '42501', null, 'an owner who has not entered the code cannot invite'
);

-- Inviting ---------------------------------------------------------------------

select pg_temp.sign_in('a1');
select lives_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', ' New@C.test ', 'worker',
    '{a0000000-0000-0000-0000-0000000000f1,b0000000-0000-0000-0000-0000000000f1}')$$,
  'an owner invites a worker'
);
select results_eq(
  'select email, status::text from public.invitations', $$values ('new@c.test', 'pending')$$,
  'the email is stored clean'
);
select results_eq(
  'select branch_id::text from public.invitation_branches', array['a0000000-0000-0000-0000-0000000000f1'],
  'another company''s branch is left out'
);
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'NEW@c.test', 'owner')$$,
  'P0001', 'already_invited', 'the same email cannot be invited twice'
);
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'Worker@a.test', 'owner')$$,
  'P0001', 'already_member', 'a colleague cannot be invited'
);
select lives_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'owner@b.test', 'auditor')$$,
  'inviting someone who has another company looks like any invitation'
);
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'worker')$$,
  'P0001', 'branch_required', 'a worker needs a branch'
);
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'manager',
    '{a0000000-0000-0000-0000-0000000000f3}')$$,
  'P0001', 'branch_required', 'an archived branch does not count'
);
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'not an email', 'owner')$$,
  '23514', null, 'the email must look like one'
);
select throws_ok(
  $$insert into public.invitations (company_id, email, role) values
    ('a0000000-0000-0000-0000-000000000000', 'x@x.test', 'owner')$$,
  '42501', null, 'invitations cannot be written directly'
);
select throws_ok(
  $$update public.invitations set role = 'owner'$$,
  '42501', null, 'invitations cannot be edited directly'
);
select lives_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'unconfirmed@c.test', 'owner')$$,
  'an owner invites an owner'
);
select lives_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'careful@c.test', 'auditor',
    '{a0000000-0000-0000-0000-0000000000f1}')$$,
  'an owner invites an auditor'
);
select is(
  (select count(*) from public.invitation_branches where invitation_id = pg_temp.invitation('careful@c.test')),
  0::bigint, 'an auditor gets no branches, because they see all of them'
);

-- Who sees invitations ---------------------------------------------------------

select pg_temp.sign_in('a4');
select is((select count(*) from public.invitations), 4::bigint, 'an auditor sees invitations');
select throws_ok(
  $$select public.revoke_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'not_found', 'an auditor cannot withdraw them'
);
select pg_temp.sign_in('a2');
select is((select count(*) from public.invitations), 0::bigint, 'a manager does not see invitations');
select pg_temp.sign_in('b1');
select is((select count(*) from public.invitations), 0::bigint, 'another company does not see invitations');
select throws_ok(
  $$select public.revoke_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'not_found', 'another company cannot withdraw them'
);
select throws_ok(
  $$select public.renew_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'not_found', 'another company cannot send them again'
);

-- Answering --------------------------------------------------------------------

select throws_ok(
  $$select public.accept_invitation(pg_temp.invitation('owner@b.test'))$$,
  'P0001', 'has_company', 'someone with a company cannot join another'
);

select pg_temp.sign_in('c2', 'aal1');
select is_empty('select 1 from public.my_invitations()', 'a stranger has no invitations');
select throws_ok(
  $$select public.accept_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'not_found', 'a stranger cannot accept someone else''s invitation'
);
select throws_ok(
  $$select public.decline_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'not_found', 'a stranger cannot decline it either'
);

select pg_temp.sign_in('c3', 'aal1');
select is_empty('select 1 from public.my_invitations()', 'an unconfirmed email has no invitations');
select throws_ok(
  $$select public.accept_invitation(pg_temp.invitation('unconfirmed@c.test'))$$,
  'P0001', 'not_found', 'an unconfirmed email cannot accept'
);

select pg_temp.sign_in('c4', 'aal1');
select is_empty('select 1 from public.my_invitations()', 'someone with 2FA sees no invitations before the code');
select throws_ok(
  $$select public.accept_invitation(pg_temp.invitation('careful@c.test'))$$,
  'P0001', 'not_found', 'and cannot accept before it'
);
select pg_temp.sign_in('c4');
select lives_ok($$select public.decline_invitation(pg_temp.invitation('careful@c.test'))$$, 'after the code they can decline');
select results_eq(
  'select * from public.my_sign_in_state()', $$values (false, true, false, false)$$,
  'a declined invitation is gone'
);

select pg_temp.sign_in('c1', 'aal1');
select results_eq(
  'select * from public.my_sign_in_state()', $$values (false, false, false, true)$$,
  'an invited person is told about it'
);
select results_eq(
  'select company_name, role::text, invited_by, branch_names from public.my_invitations()',
  $$values ('Company A', 'worker', 'Owner A', array['A North'])$$,
  'and sees who invited them, and to what'
);
select is_empty('select 1 from public.companies', 'but sees no company data before joining');

reset role;
update public.invitations set expires_at = now() where email = 'new@c.test';
set local role authenticated;
select throws_ok(
  $$select public.accept_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'not_found', 'an expired invitation cannot be accepted'
);

select pg_temp.sign_in('a1');
select throws_ok(
  $$select public.renew_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'sent_recently', 'an invitation cannot be sent again right away'
);

reset role;
update public.invitations set sent_at = now() - interval '2 minutes' where email = 'new@c.test';
set local role authenticated;
select lives_ok($$select public.renew_invitation(pg_temp.invitation('new@c.test'))$$, 'later it can');

reset role;
update public.invitations set sent_at = now() - interval '2 minutes', sent_count = 5 where email = 'new@c.test';
set local role authenticated;
select throws_ok(
  $$select public.renew_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'sent_too_often', 'but not without end'
);

select pg_temp.sign_in('c1', 'aal1');
select lives_ok($$select public.accept_invitation(pg_temp.invitation('new@c.test'))$$, 'the invited person joins');
select results_eq(
  $$select role::text from public.memberships where user_id = '00000000-0000-0000-0000-0000000000c1'$$,
  array['worker'], 'with the role they were invited to'
);
select results_eq('select name from public.branches', array['A North'], 'and sees only their branch');
select throws_ok(
  $$select public.accept_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'has_company', 'an invitation works once'
);

select pg_temp.sign_in('a1');
select lives_ok($$select public.revoke_invitation(pg_temp.invitation('unconfirmed@c.test'))$$, 'an owner withdraws an invitation');
select throws_ok(
  $$select public.revoke_invitation(pg_temp.invitation('new@c.test'))$$,
  'P0001', 'not_found', 'an accepted invitation cannot be withdrawn'
);

reset role;
update auth.users set email_confirmed_at = now() where email = 'unconfirmed@c.test';
set local role authenticated;
select pg_temp.sign_in('c3', 'aal1');
select throws_ok(
  $$select public.accept_invitation(pg_temp.invitation('unconfirmed@c.test'))$$,
  'P0001', 'not_found', 'a withdrawn invitation cannot be accepted'
);

-- The team ---------------------------------------------------------------------

select pg_temp.sign_in('a1');
select results_eq(
  $$select full_name, email, has_two_factor, cardinality(branch_ids)
    from public.list_people('a0000000-0000-0000-0000-000000000000')$$,
  $$values
    ('Owner A', 'owner@a.test', true, 0),
    ('Manager A', 'manager@a.test', false, 1),
    ('New', 'new@c.test', false, 1),
    ('Worker A', 'worker@a.test', false, 1),
    ('Auditor A', 'auditor@a.test', false, 0)$$,
  'an owner sees everyone with their details'
);
select is_empty(
  $$select 1 from public.list_people('b0000000-0000-0000-0000-000000000000')$$,
  'but nobody from another company'
);
select pg_temp.sign_in('a3', 'aal1');
select results_eq(
  $$select count(*), count(email), count(has_two_factor)
    from public.list_people('a0000000-0000-0000-0000-000000000000')$$,
  $$values (5::bigint, 0::bigint, 0::bigint)$$,
  'a worker sees names, but no emails or 2FA status'
);

select pg_temp.sign_in('a2');
select throws_ok(
  $$select public.update_member('a0000000-0000-0000-0000-0000000000e2', 'owner')$$,
  'P0001', 'not_found', 'a manager cannot promote themselves'
);
select pg_temp.sign_in('b1');
select throws_ok(
  $$select public.update_member('a0000000-0000-0000-0000-0000000000e3', 'owner')$$,
  'P0001', 'not_found', 'another company''s owner cannot change roles'
);

select pg_temp.sign_in('a1');
select throws_ok(
  $$select public.update_member('a0000000-0000-0000-0000-0000000000e3', 'manager',
    '{b0000000-0000-0000-0000-0000000000f1}')$$,
  'P0001', 'branch_required', 'another company''s branch does not count'
);
select results_eq(
  $$select role::text from public.memberships where id = 'a0000000-0000-0000-0000-0000000000e3'$$,
  array['worker'], 'and a refused change leaves the role as it was'
);
select lives_ok(
  $$select public.update_member('a0000000-0000-0000-0000-0000000000e3', 'manager',
    '{a0000000-0000-0000-0000-0000000000f1,a0000000-0000-0000-0000-0000000000f2}')$$,
  'an owner changes a role and branches'
);
select is(
  (select count(*) from public.membership_branches where membership_id = 'a0000000-0000-0000-0000-0000000000e3'),
  2::bigint, 'the new branches are assigned'
);
select lives_ok($$select public.update_member('a0000000-0000-0000-0000-0000000000e3', 'auditor')$$, 'an owner makes them an auditor');
select is(
  (select count(*) from public.membership_branches where membership_id = 'a0000000-0000-0000-0000-0000000000e3'),
  0::bigint, 'who no longer needs branches'
);
select throws_ok(
  $$select public.update_member('a0000000-0000-0000-0000-0000000000e1', 'auditor')$$,
  '23514', null, 'the last owner cannot step down'
);

-- The daily limit --------------------------------------------------------------

reset role;
insert into public.invitations (company_id, email, role, status)
select 'a0000000-0000-0000-0000-000000000000', 'bulk' || n || '@x.test', 'owner', 'revoked'
from generate_series(1, 50) n;
set local role authenticated;
select throws_ok(
  $$select public.invite_person('a0000000-0000-0000-0000-000000000000', 'more@x.test', 'owner')$$,
  'P0001', 'too_many_invitations', 'a company cannot send invitations without end'
);

select * from finish();

rollback;
