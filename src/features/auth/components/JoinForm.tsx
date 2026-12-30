'use client';

import { useActionState } from 'react';
import { Notice } from '@/components/ui/Notice';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { acceptInvitation, declineInvitation } from '../actions/invitation';

type JoinFormProps = {
  invitationId: string;
  companyName: string;
};

export function JoinForm({ invitationId, companyName }: JoinFormProps) {
  const [accepted, accept] = useActionState(acceptInvitation, {});
  const [declined, decline] = useActionState(declineInvitation, {});
  const error = accepted.error ?? declined.error;

  return (
    <div className="flex flex-col gap-3">
      {error && <Notice tone="error">{error}</Notice>}
      <form action={accept} className="flex flex-col">
        <input type="hidden" name="invitationId" value={invitationId} />
        <SubmitButton size="lg" className="h-auto min-h-13.5 py-3 whitespace-normal">
          Join {companyName}
        </SubmitButton>
      </form>
      <form action={decline} className="flex flex-col">
        <input type="hidden" name="invitationId" value={invitationId} />
        <SubmitButton size="lg" variant="outline">
          Decline
        </SubmitButton>
      </form>
    </div>
  );
}
