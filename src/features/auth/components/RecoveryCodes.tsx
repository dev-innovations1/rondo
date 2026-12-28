'use client';

import { Check, Copy } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { Links } from '@/config/paths';
import { createRecoveryCodes } from '../actions/twoFactor';
import { groupCharacters } from '../utils/groupCharacters';

export function RecoveryCodes() {
  const [state, action] = useActionState(createRecoveryCodes, {});
  const [isCopied, setIsCopied] = useState(false);

  if (!state.codes) {
    return (
      <form action={action} className="flex flex-col gap-5">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <SubmitButton size="lg">Create codes</SubmitButton>
      </form>
    );
  }

  const codes = state.codes.map((code) => groupCharacters(code, '-'));

  const copy = async () => {
    await navigator.clipboard.writeText(codes.join('\n'));
    setIsCopied(true);
  };

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid gap-x-6 gap-y-2.5 rounded-lg border bg-background p-5 font-mono text-sm sm:grid-cols-2">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        You won’t see these codes again. Each one works once.
      </p>
      <Button variant="outline" size="lg" onClick={copy}>
        {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {isCopied ? 'Copied' : 'Copy codes'}
      </Button>
      <Link href={Links.index} className={buttonVariants({ size: 'lg' })}>
        I’ve saved them
      </Link>
    </div>
  );
}
