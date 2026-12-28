'use client';

import { useActionState } from 'react';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { verifyCode } from '../actions/twoFactor';
import { CodeField } from './CodeField';

export function TwoFactorCodeForm() {
  const [state, action] = useActionState(verifyCode, {});

  return (
    <form action={action} className="flex flex-col gap-6">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <CodeField error={state.fieldErrors?.code} />
      <SubmitButton size="lg">Sign in</SubmitButton>
    </form>
  );
}
