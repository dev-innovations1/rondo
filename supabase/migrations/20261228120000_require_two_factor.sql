-- Two-factor sign-in: owners, managers and auditors must use it, workers may.
-- The rule lives in the helpers behind every policy, so a stolen password alone
-- gives no access to company data, even when calling the API directly.

create function private.has_two_factor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.mfa_factors f
    where f.user_id = (select auth.uid()) and f.status = 'verified'
  );
$$;

-- "aal2" means the second factor was checked in this session.
create function private.passed_two_factor()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((select auth.jwt()) ->> 'aal' = 'aal2', false);
$$;

create function private.is_session_allowed(member_role public.member_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select private.passed_two_factor())
    or (member_role = 'worker' and not (select private.has_two_factor()));
$$;

create or replace function private.my_company_ids(roles public.member_role[] default null)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.company_id
  from public.memberships m
  where m.user_id = (select auth.uid())
    and (roles is null or m.role = any (roles))
    and private.is_session_allowed(m.role);
$$;

create or replace function private.my_branch_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select mb.branch_id
  from public.membership_branches mb
  join public.memberships m on m.id = mb.membership_id
  where m.user_id = (select auth.uid())
    and private.is_session_allowed(m.role);
$$;

alter policy "People edit their own profile"
  on public.profiles
  using (
    id = (select auth.uid())
    and ((select private.passed_two_factor()) or not (select private.has_two_factor()))
  )
  with check (id = (select auth.uid()));

-- A new user creates a company before setting up two-factor, so only people who
-- already have it must have passed it.
create or replace function public.create_company(company_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  new_company_id uuid;
begin
  if current_user_id is null then
    raise exception 'Not signed in' using errcode = 'insufficient_privilege';
  end if;

  if private.has_two_factor() and not private.passed_two_factor() then
    raise exception 'Two-factor code required' using errcode = 'insufficient_privilege';
  end if;

  insert into public.companies (name)
  values (btrim(company_name))
  returning id into new_company_id;

  insert into public.memberships (company_id, user_id, role)
  values (new_company_id, current_user_id, 'owner');

  return new_company_id;
end;
$$;

-- Tells the app which sign-in step comes next. It works before two-factor is
-- passed, so it returns only facts about the current user and no company data.
create function public.my_sign_in_state()
returns table (has_company boolean, has_two_factor boolean, needs_two_factor boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    count(*) > 0,
    private.has_two_factor(),
    coalesce(bool_or(m.role <> 'worker'), false)
  from public.memberships m
  where m.user_id = (select auth.uid());
$$;

revoke all on function private.has_two_factor(), private.passed_two_factor(),
  private.is_session_allowed(public.member_role) from public;
grant execute on function private.has_two_factor(), private.passed_two_factor()
  to authenticated;

revoke all on function public.my_sign_in_state() from public, anon;
grant execute on function public.my_sign_in_state() to authenticated;
