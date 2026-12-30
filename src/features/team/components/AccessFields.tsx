'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { Links } from '@/config/paths';
import { needsBranches, ROLE_LABELS, type Role, ROLES } from '@/config/roles';
import type { Branch } from '../types';

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  owner: 'Runs the company: people, branches and billing.',
  manager: 'Looks after the branches you choose.',
  worker: 'Works in the branches you choose.',
  auditor: 'Sees every branch, but can’t change anything.',
};

const OPTION_CLASSES =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-input bg-card px-4 py-3 has-checked:border-primary has-checked:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2';

type AccessFieldsProps = {
  branches: Branch[];
  initialRole: Role;
  initialBranchIds?: string[];
  branchError?: string;
};

export function AccessFields({
  branches,
  initialRole,
  initialBranchIds = [],
  branchError,
}: AccessFieldsProps) {
  const [role, setRole] = useState(initialRole);
  const [branchIds, setBranchIds] = useState(initialBranchIds);
  const errorId = useId();

  return (
    <>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">Role</legend>
        {ROLES.map((option) => (
          <label key={option} className={OPTION_CLASSES}>
            <input
              type="radio"
              name="role"
              value={option}
              defaultChecked={option === role}
              onChange={() => setRole(option)}
              className="size-4 shrink-0 accent-primary outline-none"
            />
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold">{ROLE_LABELS[option]}</span>
              <span className="text-sm text-muted-foreground">{ROLE_DESCRIPTIONS[option]}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {needsBranches(role) && (
        <fieldset
          className="flex flex-col gap-2"
          aria-describedby={branchError ? errorId : undefined}
        >
          <legend className="mb-2 text-sm font-semibold">Branches</legend>
          {branches.map(({ id, name, isArchived }) => (
            <label key={id} className={OPTION_CLASSES}>
              <input
                type="checkbox"
                name="branchIds"
                value={id}
                defaultChecked={branchIds.includes(id)}
                onChange={({ target }) =>
                  setBranchIds((ids) =>
                    target.checked ? [...ids, id] : ids.filter((other) => other !== id),
                  )
                }
                className="size-4 shrink-0 accent-primary outline-none"
              />
              <span className="min-w-0 text-[15px] font-medium break-words">
                {name}
                {isArchived && <span className="text-muted-foreground"> (archived)</span>}
              </span>
            </label>
          ))}
          {branches.length === 0 && (
            <p className="text-[15px] text-muted-foreground">
              You have no branches yet.{' '}
              <Link
                href={Links.team.newBranch}
                className="font-semibold text-accent-foreground underline"
              >
                Add one first
              </Link>
              .
            </p>
          )}
          {branchError && (
            <p id={errorId} role="alert" className="text-sm font-medium text-destructive">
              {branchError}
            </p>
          )}
        </fieldset>
      )}
    </>
  );
}
