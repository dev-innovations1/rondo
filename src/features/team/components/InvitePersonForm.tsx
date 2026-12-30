'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { invitePerson } from '../actions/invitations';
import type { Branch } from '../types';
import { AccessFields } from './AccessFields';

type InvitePersonFormProps = {
  companyId: string;
  branches: Branch[];
};

export function InvitePersonForm({ companyId, branches }: InvitePersonFormProps) {
  const [state, action] = useActionState(invitePerson, {});

  return (
    <form action={action} className="flex flex-col gap-6">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="companyId" value={companyId} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="off"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <AccessFields
        branches={branches}
        initialRole="worker"
        branchError={state.fieldErrors?.branchIds}
      />
      <SubmitButton size="lg">Send invitation</SubmitButton>
    </form>
  );
}
