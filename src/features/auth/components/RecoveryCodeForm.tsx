'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { verifyRecoveryCode } from '../actions/twoFactor';

export function RecoveryCodeForm() {
  const [state, action] = useActionState(verifyRecoveryCode, {});

  return (
    <form action={action} className="flex flex-col gap-6">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Field
        label="Recovery code"
        name="code"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={64}
        required
        autoFocus
        placeholder="xxxx-xxxx-xxxx-xxxx"
        error={state.fieldErrors?.code}
      />
      <SubmitButton size="lg">Sign in</SubmitButton>
    </form>
  );
}
