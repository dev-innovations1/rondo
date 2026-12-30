-- Invitations: an owner invites an email address with a role and branches. Only the
-- person who confirmed that address can accept, so the email itself holds no secret.

create type public.invitation_status as enum ('pending', 'accepted', 'declined', 'revoked');

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  email text not null check (
    email = lower(btrim(email)) and email like '%_@_%' and char_length(email) <= 254
  ),
  role public.member_role not null,
  status public.invitation_status not null default 'pending',
  invited_by uuid references public.profiles (id) on delete set null,
  sent_at timestamptz not null default now(),
  sent_count int not null default 1,
  expires_at timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, company_id)
);

create unique index invitations_one_pending_per_email
  on public.invitations (company_id, email) where status = 'pending';
create index invitations_pending_email_idx on public.invitations (email) where status = 'pending';
create index invitations_company_id_created_at_idx on public.invitations (company_id, created_at);
create index invitations_invited_by_idx on public.invitations (invited_by);

create table public.invitation_branches (
  invitation_id uuid not null,
  branch_id uuid not null,
  company_id uuid not null,
  primary key (invitation_id, branch_id),
  foreign key (invitation_id, company_id)
    references public.invitations (id, company_id) on delete cascade,
  foreign key (branch_id, company_id)
    references public.branches (id, company_id) on delete cascade
);

create index invitation_branches_branch_id_idx
  on public.invitation_branches (branch_id, company_id);
create index invitation_branches_company_id_idx on public.invitation_branches (company_id);

create trigger set_updated_at before update on public.invitations
  for each row execute function private.set_updated_at();

-- Read only: every change goes through the functions below.
revoke all on public.invitations, public.invitation_branches from anon, authenticated;
grant select on public.invitations, public.invitation_branches to authenticated;

alter table public.invitations enable row level security;
alter table public.invitation_branches enable row level security;

create policy "Owners and auditors see invitations"
  on public.invitations for select to authenticated
  using (company_id in (select private.my_company_ids('{owner,auditor}')));

create policy "Owners and auditors see invited branches"
  on public.invitation_branches for select to authenticated
  using (company_id in (select private.my_company_ids('{owner,auditor}')));

-- Helpers --------------------------------------------------------------------

-- Read from the table, not the token, which can hold an address that has since changed.
create function private.my_confirmed_email()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select lower(u.email)
  from auth.users u
  where u.id = (select auth.uid()) and u.email_confirmed_at is not null;
$$;

-- Managers and workers belong to branches. Owners and auditors see every branch.
create function private.needs_branches(member_role public.member_role)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select member_role in ('manager', 'worker');
$$;

-- Inviting -------------------------------------------------------------------
-- The app turns the error messages into text for people.

create function public.invite_person(
  company uuid,
  person_email text,
  person_role public.member_role,
  branch_ids uuid[] default '{}'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean_email text := lower(btrim(person_email));
  new_invitation_id uuid;
begin
  if company is null or company not in (select private.my_company_ids('{owner}')) then
    raise exception 'not_allowed' using errcode = 'insufficient_privilege';
  end if;

  -- The lock makes invitations sent at the same moment wait, so the limit holds.
  perform 1 from public.companies c where c.id = company for no key update;

  if exists (
    select 1
    from public.memberships m
    join auth.users u on u.id = m.user_id
    where m.company_id = company and lower(u.email) = clean_email
  ) then
    raise exception 'already_member';
  end if;

  if exists (
    select 1
    from public.invitations i
    where i.company_id = company and i.email = clean_email and i.status = 'pending'
  ) then
    raise exception 'already_invited';
  end if;

  -- Stops a company from using Rondo to send spam. Withdrawn invitations count too.
  if (
    select count(*)
    from public.invitations i
    where i.company_id = company and i.created_at > now() - interval '1 day'
  ) >= 50 then
    raise exception 'too_many_invitations';
  end if;

  insert into public.invitations (company_id, email, role, invited_by)
  values (company, clean_email, person_role, auth.uid())
  returning id into new_invitation_id;

  if private.needs_branches(person_role) then
    insert into public.invitation_branches (invitation_id, branch_id, company_id)
    select new_invitation_id, b.id, b.company_id
    from public.branches b
    where b.company_id = company and b.archived_at is null and b.id = any (branch_ids);

    if not found then
      raise exception 'branch_required';
    end if;
  end if;

  return new_invitation_id;
end;
$$;

-- Renews an invitation before its email is sent again.
create function public.renew_invitation(invitation uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_invitation public.invitations;
begin
  select * into current_invitation
  from public.invitations i
  where i.id = invitation
    and i.status = 'pending'
    and i.company_id in (select private.my_company_ids('{owner}'))
  for update;

  if not found then
    raise exception 'not_found';
  end if;

  if current_invitation.sent_at > now() - interval '1 minute' then
    raise exception 'sent_recently';
  end if;

  if current_invitation.sent_count >= 5 then
    raise exception 'sent_too_often';
  end if;

  update public.invitations
  set sent_at = now(), sent_count = sent_count + 1, expires_at = now() + interval '7 days'
  where id = invitation;
end;
$$;

create function public.revoke_invitation(invitation uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.invitations
  set status = 'revoked'
  where id = invitation
    and status = 'pending'
    and company_id in (select private.my_company_ids('{owner}'));

  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

-- Answering ------------------------------------------------------------------

-- Expired invitations are left out, and so is everything until a person with two-factor
-- has entered the code.
create function private.my_open_invitation_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select i.id
  from public.invitations i
  where i.email = (select private.my_confirmed_email())
    and i.status = 'pending'
    and i.expires_at > now()
    and ((select private.passed_two_factor()) or not (select private.has_two_factor()));
$$;

create function public.my_invitations()
returns table (
  id uuid,
  company_name text,
  role public.member_role,
  invited_by text,
  branch_names text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    i.id,
    c.name,
    i.role,
    p.full_name,
    array(
      select b.name
      from public.invitation_branches ib
      join public.branches b on b.id = ib.branch_id
      where ib.invitation_id = i.id
      order by b.name
    )
  from public.invitations i
  join public.companies c on c.id = i.company_id
  left join public.profiles p on p.id = i.invited_by
  where i.id in (select private.my_open_invitation_ids())
  order by i.created_at;
$$;

create function public.accept_invitation(invitation uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  accepted public.invitations;
  new_membership_id uuid;
begin
  -- One person answering twice at the same moment waits here.
  perform 1 from public.profiles p where p.id = current_user_id for no key update;

  if exists (select 1 from public.memberships m where m.user_id = current_user_id) then
    raise exception 'has_company';
  end if;

  update public.invitations i
  set status = 'accepted'
  where i.id = invitation
    and i.status = 'pending'
    and i.id in (select private.my_open_invitation_ids())
  returning * into accepted;

  if not found then
    raise exception 'not_found';
  end if;

  insert into public.memberships (company_id, user_id, role)
  values (accepted.company_id, current_user_id, accepted.role)
  returning id into new_membership_id;

  insert into public.membership_branches (membership_id, branch_id, company_id)
  select new_membership_id, ib.branch_id, ib.company_id
  from public.invitation_branches ib
  where ib.invitation_id = accepted.id;
end;
$$;

create function public.decline_invitation(invitation uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.invitations i
  set status = 'declined'
  where i.id = invitation
    and i.status = 'pending'
    and i.id in (select private.my_open_invitation_ids());

  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

-- The team -------------------------------------------------------------------

-- Emails and two-factor status are for owners and auditors only.
create function public.list_people(company uuid)
returns table (
  membership_id uuid,
  user_id uuid,
  full_name text,
  email text,
  role public.member_role,
  has_two_factor boolean,
  branch_ids uuid[]
)
language sql
stable
security definer
set search_path = ''
as $$
  with viewer as (
    select company in (select private.my_company_ids('{owner,auditor}')) as sees_details
  )
  select
    m.id,
    m.user_id,
    p.full_name,
    case when v.sees_details then u.email::text end,
    m.role,
    case when v.sees_details then exists (
      select 1 from auth.mfa_factors f where f.user_id = m.user_id and f.status = 'verified'
    ) end,
    array(
      select mb.branch_id from public.membership_branches mb where mb.membership_id = m.id
    )
  from public.memberships m
  join public.profiles p on p.id = m.user_id
  join auth.users u on u.id = m.user_id
  cross join viewer v
  where m.company_id = company and company in (select private.my_company_ids())
  order by m.role, lower(p.full_name), m.created_at;
$$;

-- Changes the role and branches together. Runs as the caller, so RLS decides who may.
create function public.update_member(
  membership uuid,
  new_role public.member_role,
  branch_ids uuid[] default '{}'
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  member_company_id uuid;
  wanted_ids uuid[] := case
    when private.needs_branches(new_role) then coalesce(branch_ids, '{}') else '{}'
  end;
begin
  update public.memberships m
  set role = new_role
  where m.id = membership
  returning m.company_id into member_company_id;

  if not found then
    raise exception 'not_found';
  end if;

  delete from public.membership_branches mb
  where mb.membership_id = membership and mb.branch_id <> all (wanted_ids);

  insert into public.membership_branches (membership_id, branch_id, company_id)
  select membership, b.id, b.company_id
  from public.branches b
  where b.company_id = member_company_id and b.id = any (wanted_ids)
  on conflict do nothing;

  if private.needs_branches(new_role) and not exists (
    select 1 from public.membership_branches mb where mb.membership_id = membership
  ) then
    raise exception 'branch_required';
  end if;
end;
$$;

-- Sign-in: an invited person joins a company instead of creating one ----------

drop function public.my_sign_in_state();

create function public.my_sign_in_state()
returns table (
  has_company boolean,
  has_two_factor boolean,
  needs_two_factor boolean,
  has_invitation boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    count(*) > 0,
    private.has_two_factor(),
    coalesce(bool_or(m.role <> 'worker'), false),
    exists (select private.my_open_invitation_ids())
  from public.memberships m
  where m.user_id = (select auth.uid());
$$;

-- Who may call what ----------------------------------------------------------

revoke all on function private.my_confirmed_email(), private.my_open_invitation_ids(),
  private.needs_branches(public.member_role) from public;
grant execute on function private.needs_branches(public.member_role) to authenticated;

revoke all on function
  public.invite_person(uuid, text, public.member_role, uuid[]),
  public.renew_invitation(uuid),
  public.revoke_invitation(uuid),
  public.my_invitations(),
  public.accept_invitation(uuid),
  public.decline_invitation(uuid),
  public.list_people(uuid),
  public.update_member(uuid, public.member_role, uuid[]),
  public.my_sign_in_state()
from public, anon;

grant execute on function
  public.invite_person(uuid, text, public.member_role, uuid[]),
  public.renew_invitation(uuid),
  public.revoke_invitation(uuid),
  public.my_invitations(),
  public.accept_invitation(uuid),
  public.decline_invitation(uuid),
  public.list_people(uuid),
  public.update_member(uuid, public.member_role, uuid[]),
  public.my_sign_in_state()
to authenticated;
