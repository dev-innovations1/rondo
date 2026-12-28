'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { Links } from '@/config/paths';
import { signIn } from '../actions/session';
import { AuthLink } from './AuthLink';

export function SignInForm() {
  const [state, action] = useActionState(signIn, {});

  return (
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
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />
      <SubmitButton size="lg">Sign in</SubmitButton>
      <div className="flex flex-col items-start">
        <AuthLink href={Links.forgotPassword.index}>Forgot your password?</AuthLink>
        <AuthLink href={Links.signUp.index}>Create an account</AuthLink>
      </div>
    </form>
  );
}
