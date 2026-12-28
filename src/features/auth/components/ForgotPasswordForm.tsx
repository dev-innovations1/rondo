'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { Links } from '@/config/paths';
import { requestPasswordReset } from '../actions/password';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, {});

  if (state.isDone) {
    return (
      <>
        <AuthHeader title="Check your email">
          If {state.values?.email} has an account, a link to choose a new password is on its way.
        </AuthHeader>
        <AuthLink href={Links.signIn.index}>Back to sign in</AuthLink>
      </>
    );
  }

  return (
    <>
      <AuthHeader title="Reset your password">
        Enter your email and we’ll send you a link to choose a new one.
      </AuthHeader>
      <form action={action} className="flex flex-col gap-5">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email}
        />
        <SubmitButton size="lg">Send link</SubmitButton>
        <div>
          <AuthLink href={Links.signIn.index}>Back to sign in</AuthLink>
        </div>
      </form>
    </>
  );
}
