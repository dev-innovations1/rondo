'use client';

import { useActionState } from 'react';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { Links } from '@/config/paths';
import { signUp } from '../actions/session';
import { MIN_PASSWORD_LENGTH } from '../utils/schemas';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';

export function SignUpForm({ invitedEmail }: { invitedEmail?: string }) {
  const [state, action] = useActionState(signUp, {});

  if (state.isDone) {
    return (
      <>
        <AuthHeader title="Check your email">
          We’ve sent a link to {state.values?.email}. Open it to finish creating your account.
        </AuthHeader>
        <p className="leading-normal text-muted-foreground">
          Nothing there? Check spam. If you already have an account, sign in instead.
        </p>
        <AuthLink href={Links.signIn.index}>Back to sign in</AuthLink>
      </>
    );
  }

  return (
    <>
      <AuthHeader title="Create your account">
        {invitedEmail
          ? 'Use the email your invitation was sent to.'
          : 'For company owners. If you work at a company that uses Rondo, ask its owner to invite you.'}
      </AuthHeader>
      <form action={action} className="flex flex-col gap-5">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <Field
          label="Your name"
          name="fullName"
          autoComplete="name"
          maxLength={120}
          required
          defaultValue={state.values?.fullName}
          error={state.fieldErrors?.fullName}
        />
        <Field
          label="Work email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.values?.email ?? invitedEmail}
          error={state.fieldErrors?.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          required
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          error={state.fieldErrors?.password}
        />
        <SubmitButton size="lg">Create account</SubmitButton>
        <div>
          <AuthLink href={Links.signIn.index}>I already have an account</AuthLink>
        </div>
      </form>
    </>
  );
}
