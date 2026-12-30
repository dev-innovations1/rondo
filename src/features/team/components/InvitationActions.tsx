'use client';

import { useActionState } from 'react';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { resendInvitation, revokeInvitation } from '../actions/invitations';

export function InvitationActions({ id, email }: { id: string; email: string }) {
  const [resent, resend] = useActionState(resendInvitation, {});
  const [revoked, revoke] = useActionState(revokeInvitation, {});
  const error = resent.error ?? revoked.error;

  return (
    <div className="flex flex-col items-end">
      <div className="flex gap-4">
        <form action={resend}>
          <input type="hidden" name="id" value={id} />
          <SubmitButton variant="link" size="inline" aria-label={`Send again to ${email}`}>
            {resent.isDone ? 'Sent' : 'Send again'}
          </SubmitButton>
        </form>
        <form action={revoke}>
          <input type="hidden" name="id" value={id} />
          <SubmitButton
            variant="link"
            size="inline"
            aria-label={`Withdraw the invitation for ${email}`}
            className="text-destructive"
          >
            Withdraw
          </SubmitButton>
        </form>
      </div>
      <p role="status" className="pb-2 text-xs font-medium text-destructive empty:hidden">
        {error}
      </p>
    </div>
  );
}
