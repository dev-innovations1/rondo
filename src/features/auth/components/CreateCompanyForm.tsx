'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { createCompany } from '../actions/company';

export function CreateCompanyForm() {
  const [state, action] = useActionState(createCompany, {});

  return (
    <form action={action} className="flex flex-col gap-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Field
        label="Company name"
        name="name"
        autoComplete="organization"
        maxLength={120}
        required
        autoFocus
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
      />
      <SubmitButton size="lg">Create company</SubmitButton>
    </form>
  );
}
