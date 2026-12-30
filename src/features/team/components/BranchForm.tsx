'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import type { FormAction } from '@/lib/formState';

type BranchFormProps = {
  action: FormAction;
  initialName?: string;
  submitLabel: string;
};

export function BranchForm({ action, initialName, submitLabel }: BranchFormProps) {
  const [state, submit] = useActionState(action, {});

  return (
    <form action={submit} className="flex flex-col gap-5">
      <Field
        label="Branch name"
        name="name"
        autoComplete="off"
        maxLength={120}
        required
        defaultValue={state.values?.name ?? initialName}
        error={state.fieldErrors?.name}
      />
      <SubmitButton size="lg">{submitLabel}</SubmitButton>
    </form>
  );
}
