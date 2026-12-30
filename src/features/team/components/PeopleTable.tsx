'use client';

import { Plus, Search, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonVariants } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Cell, ColumnHeader, RowHeader, Table } from '@/components/ui/Table';
import { Links } from '@/config/paths';
import { ROLE_LABELS, type Role, ROLES } from '@/config/roles';
import { getInitials } from '@/lib/getInitials';
import type { Branch, Person } from '../types';
import { filterPeople } from '../utils/filterPeople';
import { getBranchLabel } from '../utils/getBranchLabel';
import { ROLE_TONES } from './roleTones';

type PeopleTableProps = {
  people: Person[];
  branches: Branch[];
  viewerId: string;
  canEdit: boolean;
  showsTwoFactor: boolean;
};

const FILTERS: { label: string; role: Role | null }[] = [
  { label: 'Everyone', role: null },
  ...ROLES.map((role) => ({ label: `${ROLE_LABELS[role]}s`, role })),
];

export function PeopleTable({
  people,
  branches,
  viewerId,
  canEdit,
  showsTwoFactor,
}: PeopleTableProps) {
  const [role, setRole] = useState<Role | null>(null);
  const [search, setSearch] = useState('');
  const shown = filterPeople(people, role, search);

  function showEveryone() {
    setRole(null);
    setSearch('');
  }

  return (
    <section aria-label="People" className="flex flex-col gap-4">
      <div className="flex flex-wrap justify-between gap-3">
        <div role="group" aria-label="Filter by role" className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <Button
              key={filter.label}
              variant={filter.role === role ? 'default' : 'outline'}
              aria-pressed={filter.role === role}
              onClick={() => setRole(filter.role)}
              className="px-4"
            >
              {filter.label}
            </Button>
          ))}
        </div>
        <label className="flex h-11 max-w-85 flex-1 basis-60 items-center gap-2.5 rounded-lg border border-input bg-card px-3.5 focus-within:outline-2 focus-within:outline-offset-2">
          <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <span className="sr-only">Search people</span>
          <input
            type="search"
            placeholder="Search people"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>
      {shown.length > 0 && (
        <Table className={showsTwoFactor ? 'min-w-215' : 'min-w-150'}>
          <thead>
            <tr>
              <ColumnHeader className="w-[36%]">Person</ColumnHeader>
              <ColumnHeader className="w-[14%]">Role</ColumnHeader>
              <ColumnHeader>Branch</ColumnHeader>
              {showsTwoFactor && <ColumnHeader className="w-[16%]">Two-factor</ColumnHeader>}
              {canEdit && <ColumnHeader className="w-[10%] text-right">Actions</ColumnHeader>}
            </tr>
          </thead>
          <tbody>
            {shown.map((person) => (
              <tr key={person.id}>
                <RowHeader>
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold"
                    >
                      {getInitials(person.name)}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">
                        {person.name}
                        {person.userId === viewerId && (
                          <span className="font-normal text-muted-foreground"> (you)</span>
                        )}
                      </span>
                      {person.email && (
                        <span className="truncate text-xs font-normal text-muted-foreground">
                          {person.email}
                        </span>
                      )}
                    </span>
                  </span>
                </RowHeader>
                <Cell>
                  <Badge tone={ROLE_TONES[person.role]}>{ROLE_LABELS[person.role]}</Badge>
                </Cell>
                <Cell className="break-words">
                  {getBranchLabel(person.role, person.branchIds, branches)}
                </Cell>
                {showsTwoFactor && (
                  <Cell>
                    {person.hasTwoFactor ? 'On' : <Badge tone="destructive">Not set up</Badge>}
                  </Cell>
                )}
                {canEdit && (
                  <Cell className="py-1 text-right">
                    {person.userId !== viewerId && (
                      <Link
                        href={`${Links.team.people}/${person.id}`}
                        aria-label={`Edit ${person.name}`}
                        className={buttonVariants({ variant: 'link', size: 'inline' })}
                      >
                        Edit
                      </Link>
                    )}
                  </Cell>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <div role="status" className="empty:hidden">
        {shown.length === 0 &&
          (role && !search.trim() ? (
            <EmptyState
              icon={Users}
              title={`No ${ROLE_LABELS[role].toLowerCase()}s yet`}
              description={`${ROLE_LABELS[role]}s appear here once they join the company.`}
              action={
                canEdit && (
                  <Link href={Links.team.invite} className={buttonVariants({ variant: 'outline' })}>
                    <Plus aria-hidden="true" />
                    Invite person
                  </Link>
                )
              }
            />
          ) : (
            <EmptyState
              icon={Search}
              title="Nobody found"
              description="Check the spelling, or look through everyone."
              action={
                <Button variant="outline" onClick={showEveryone}>
                  Show everyone
                </Button>
              }
            />
          ))}
      </div>
    </section>
  );
}
