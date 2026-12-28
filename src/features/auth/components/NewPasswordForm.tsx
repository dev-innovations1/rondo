'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { setNewPassword } from '../actions/password';
import { MIN_PASSWORD_LENGTH } from '../utils/schemas';

export function NewPasswordForm() {
  const [state, action] = useActionState(setNewPassword, {});

  return (
    <form action={action} className="flex flex-col gap-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        required
        autoFocus
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={state.fieldErrors?.password}
      />
      <SubmitButton size="lg">Save password</SubmitButton>
    </form>
  );
}
