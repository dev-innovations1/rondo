'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import type { FormAction } from '@/lib/formState';

type ConfirmActionProps = {
  id: string;
  title: string;
  description: string;
  label: string;
  confirmLabel: string;
  action: FormAction;
};

export function ConfirmAction(props: ConfirmActionProps) {
  const { id, title, description, label, confirmLabel, action } = props;
  const [isAsking, setIsAsking] = useState(false);
  const [state, submit] = useActionState(action, {});

  return (
    <section className="flex flex-col items-start gap-3 border-t pt-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-[15px] text-muted-foreground">{description}</p>
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {isAsking ? (
        <form action={submit} className="flex flex-wrap gap-2.5">
          <input type="hidden" name="id" value={id} />
          <SubmitButton variant="destructive" autoFocus>
            {confirmLabel}
          </SubmitButton>
          <Button variant="outline" onClick={() => setIsAsking(false)}>
            Cancel
          </Button>
        </form>
      ) : (
        <Button variant="outline" onClick={() => setIsAsking(true)}>
          {label}
        </Button>
      )}
    </section>
  );
}
