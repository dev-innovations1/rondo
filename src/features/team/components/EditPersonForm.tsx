'use client';

import { useActionState } from 'react';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { updatePerson } from '../actions/people';
import type { Branch, Person } from '../types';
import { AccessFields } from './AccessFields';

export function EditPersonForm({ person, branches }: { person: Person; branches: Branch[] }) {
  const [state, action] = useActionState(updatePerson, {});

  return (
    <form action={action} className="flex flex-col gap-6">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="personId" value={person.id} />
      <AccessFields
        branches={branches}
        initialRole={person.role}
        initialBranchIds={person.branchIds}
        branchError={state.fieldErrors?.branchIds}
      />
      <SubmitButton size="lg">Save</SubmitButton>
    </form>
  );
}
