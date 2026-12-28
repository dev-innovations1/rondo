-- Tenancy: a company owns branches, and people belong to a company through a membership.
-- RLS keeps each company's rows private. Composite foreign keys make a link between
-- two companies impossible even for code that bypasses RLS.

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

create type public.member_role as enum ('owner', 'manager', 'worker', 'auditor');

-- Tables ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, company_id)
);

create unique index branches_company_id_name_key
  on public.branches (company_id, lower(btrim(name)));

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.member_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, user_id),
  unique (id, company_id)
);

create index memberships_user_id_idx on public.memberships (user_id);

-- Which branches a manager or worker belongs to. Owners and auditors see every branch.
create table public.membership_branches (
  membership_id uuid not null,
  branch_id uuid not null,
  company_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (membership_id, branch_id),
  foreign key (membership_id, company_id)
    references public.memberships (id, company_id) on delete cascade,
  foreign key (branch_id, company_id)
    references public.branches (id, company_id) on delete cascade
);

create index membership_branches_branch_id_idx
  on public.membership_branches (branch_id, company_id);
create index membership_branches_company_id_idx on public.membership_branches (company_id);

-- Access helpers -------------------------------------------------------------
-- Security definer, so a policy can read memberships without triggering its own RLS.

create function private.my_company_ids(roles public.member_role[] default null)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.company_id
  from public.memberships m
  where m.user_id = (select auth.uid())
    and (roles is null or m.role = any (roles));
$$;

create function private.my_branch_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select mb.branch_id
  from public.membership_branches mb
  join public.memberships m on m.id = mb.membership_id
  where m.user_id = (select auth.uid());
$$;

create function private.my_colleague_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.user_id
  from public.memberships m
  where m.company_id in (select private.my_company_ids());
$$;

-- Triggers -------------------------------------------------------------------

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();

  return new;
end;
$$;

create trigger set_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.companies
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.branches
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.memberships
  for each row execute function private.set_updated_at();

create function private.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 120));

  return new;
end;
$$;

create trigger create_profile after insert on auth.users
  for each row execute function private.create_profile_for_new_user();

create function private.keep_one_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- The lock makes two owners leaving at the same moment wait for each other.
  perform 1 from public.companies c where c.id = old.company_id for no key update;

  -- The company itself is being deleted.
  if not found then
    return null;
  end if;

  if not exists (
    select 1
    from public.memberships m
    where m.company_id = old.company_id and m.role = 'owner'
  ) then
    raise exception 'A company must have at least one owner' using errcode = 'check_violation';
  end if;

  return null;
end;
$$;

create trigger keep_one_owner_on_update after update of role on public.memberships
  for each row when (old.role = 'owner' and new.role <> 'owner')
  execute function private.keep_one_owner();
create trigger keep_one_owner_on_delete after delete on public.memberships
  for each row when (old.role = 'owner')
  execute function private.keep_one_owner();

-- Creating a company ---------------------------------------------------------
-- The only way to create one: the company and its owner appear together or not at all.

create function public.create_company(company_name text)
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

  insert into public.companies (name)
  values (btrim(company_name))
  returning id into new_company_id;

  insert into public.memberships (company_id, user_id, role)
  values (new_company_id, current_user_id, 'owner');

  return new_company_id;
end;
$$;

-- Privileges -----------------------------------------------------------------
-- Start from nothing, then allow only what the app needs. Column grants keep
-- company_id and user_id fixed once a row exists.

revoke all on public.profiles, public.companies, public.branches,
  public.memberships, public.membership_branches from anon, authenticated;

grant select on public.profiles, public.companies, public.branches,
  public.memberships, public.membership_branches to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant update (name) on public.companies to authenticated;
grant insert (company_id, name), update (name, archived_at) on public.branches to authenticated;
grant update (role), delete on public.memberships to authenticated;
grant insert (membership_id, branch_id, company_id), delete
  on public.membership_branches to authenticated;

revoke all on all functions in schema private from public;
grant execute on function private.my_company_ids(public.member_role[]),
  private.my_branch_ids(), private.my_colleague_ids() to authenticated;

revoke all on function public.create_company(text) from public, anon;
grant execute on function public.create_company(text) to authenticated;

-- Row level security ---------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.branches enable row level security;
alter table public.memberships enable row level security;
alter table public.membership_branches enable row level security;

create policy "People see themselves and their colleagues"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or id in (select private.my_colleague_ids()));

create policy "People edit their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Members see their company"
  on public.companies for select to authenticated
  using (id in (select private.my_company_ids()));

create policy "Owners edit their company"
  on public.companies for update to authenticated
  using (id in (select private.my_company_ids('{owner}')))
  with check (id in (select private.my_company_ids('{owner}')));

create policy "Owners and auditors see all branches, others see their own"
  on public.branches for select to authenticated
  using (
    company_id in (select private.my_company_ids('{owner,auditor}'))
    or id in (select private.my_branch_ids())
  );

create policy "Owners add branches"
  on public.branches for insert to authenticated
  with check (company_id in (select private.my_company_ids('{owner}')));

create policy "Owners edit branches"
  on public.branches for update to authenticated
  using (company_id in (select private.my_company_ids('{owner}')))
  with check (company_id in (select private.my_company_ids('{owner}')));

create policy "Members see who is in their company"
  on public.memberships for select to authenticated
  using (company_id in (select private.my_company_ids()));

create policy "Owners change roles"
  on public.memberships for update to authenticated
  using (company_id in (select private.my_company_ids('{owner}')))
  with check (company_id in (select private.my_company_ids('{owner}')));

create policy "Owners remove people"
  on public.memberships for delete to authenticated
  using (company_id in (select private.my_company_ids('{owner}')));

create policy "Members see branch assignments in their company"
  on public.membership_branches for select to authenticated
  using (company_id in (select private.my_company_ids()));

create policy "Owners assign branches"
  on public.membership_branches for insert to authenticated
  with check (company_id in (select private.my_company_ids('{owner}')));

create policy "Owners unassign branches"
  on public.membership_branches for delete to authenticated
  using (company_id in (select private.my_company_ids('{owner}')));
