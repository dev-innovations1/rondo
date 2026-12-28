'use client';

import { useActionState } from 'react';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { Links } from '@/config/paths';
import { confirmEmailLink } from '../actions/password';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';

type ConfirmFormProps = {
  tokenHash: string;
  type: string;
};

// The click matters: mail scanners open links, and opening alone must not use the token up.
export function ConfirmForm({ tokenHash, type }: ConfirmFormProps) {
  const [state, action] = useActionState(confirmEmailLink, {});
  const isReset = type === 'recovery';

  return (
    <>
      <AuthHeader title={isReset ? 'Reset your password' : 'Confirm your email'}>
        {isReset
          ? 'Continue to choose a new password.'
          : 'One click and your account is ready to use.'}
      </AuthHeader>
      <form action={action} className="flex flex-col gap-5">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <input type="hidden" name="tokenHash" value={tokenHash} />
        <input type="hidden" name="type" value={type} />
        <SubmitButton size="lg">{isReset ? 'Continue' : 'Confirm email'}</SubmitButton>
        {state.error && (
          <div className="flex flex-col items-start">
            <AuthLink href={isReset ? Links.forgotPassword.index : Links.signIn.index}>
              {isReset ? 'Get a new link' : 'Sign in to get a new link'}
            </AuthLink>
          </div>
        )}
      </form>
    </>
  );
}
