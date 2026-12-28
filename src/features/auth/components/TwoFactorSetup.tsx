'use client';

import Image from 'next/image';
import { useActionState } from 'react';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { finishTwoFactorSetup, startTwoFactorSetup } from '../actions/twoFactor';
import { groupCharacters } from '../utils/groupCharacters';
import { CodeField } from './CodeField';

export function TwoFactorSetup() {
  const [setup, start] = useActionState(startTwoFactorSetup, {});
  const [state, finish] = useActionState(finishTwoFactorSetup, {});

  if (!setup.factorId || !setup.qrCode || !setup.secret) {
    return (
      <form action={start} className="flex flex-col gap-5">
        {setup.error && <Notice tone="error">{setup.error}</Notice>}
        <SubmitButton size="lg">Show QR code</SubmitButton>
      </form>
    );
  }

  return (
    <form action={finish} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-5">
        <Image
          src={setup.qrCode}
          alt="QR code for your authenticator app"
          width={168}
          height={168}
          unoptimized
          className="rounded-lg border bg-white p-2"
        />
        <div className="min-w-0 flex-1 basis-44">
          <p className="text-sm font-semibold">Can’t scan it?</p>
          <p className="mt-1 text-sm text-muted-foreground">Type this key into the app:</p>
          <code className="mt-2 block text-sm font-medium break-words">
            {groupCharacters(setup.secret, ' ')}
          </code>
        </div>
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="factorId" value={setup.factorId} />
      <CodeField error={state.fieldErrors?.code} />
      <SubmitButton size="lg">Turn on</SubmitButton>
    </form>
  );
}
