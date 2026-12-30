import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { ROLE_LABELS } from '@/config/roles';
import { getAccount } from '../queries/getAccount';
import { getInvitation } from '../queries/getInvitation';
import { getSignInState } from '../queries/getSignInState';
import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { JoinForm } from './JoinForm';
import { SignOutButton } from './SignOutButton';

export async function JoinPage({ invitedEmail }: { invitedEmail?: string }) {
  if (!(await getSignInState())) {
    const query = invitedEmail ? `?${new URLSearchParams({ email: invitedEmail })}` : '';

    redirect(`${Links.signUp.index}${query}`);
  }

  const step = await requireStep('join', 'createCompany', 'done');

  if (step === 'done') {
    const { companyName } = await getAccount();

    return (
      <>
        <AuthHeader title={`You’re in ${companyName}`}>
          An account belongs to one company. To join another one, ask for an invitation to a
          different email.
        </AuthHeader>
        <div className="flex flex-col items-start">
          <AuthLink href={Links.index}>Open Rondo</AuthLink>
          <SignOutButton>Sign in with another account</SignOutButton>
        </div>
      </>
    );
  }

  const invitation = await getInvitation();

  if (!invitation) {
    return (
      <>
        <AuthHeader title="No open invitation">
          It may have expired or been withdrawn, or it was sent to a different email than the one
          you’re signed in with.
        </AuthHeader>
        <div className="flex flex-col items-start">
          <SignOutButton>Sign in with another account</SignOutButton>
          <AuthLink href={Links.createCompany.index}>Create my own company</AuthLink>
        </div>
      </>
    );
  }

  const { id, companyName, role, invitedBy, branchNames } = invitation;

  return (
    <>
      <AuthHeader title={`Join ${companyName}`}>
        {invitedBy ? `${invitedBy} invited you.` : 'You’re invited.'}
      </AuthHeader>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 rounded-lg border px-4 py-3.5 text-[15px]">
        <dt className="text-muted-foreground">Role</dt>
        <dd className="font-semibold">{ROLE_LABELS[role]}</dd>
        <dt className="text-muted-foreground">{branchNames.length > 1 ? 'Branches' : 'Branch'}</dt>
        <dd className="font-semibold break-words">{branchNames.join(', ') || 'All branches'}</dd>
      </dl>
      <JoinForm key={id} invitationId={id} companyName={companyName} />
      <SignOutButton>Sign in with another account</SignOutButton>
    </>
  );
}
