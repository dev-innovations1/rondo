import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { getSignInState } from '../queries/getSignInState';
import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { RecoveryCodes } from './RecoveryCodes';

export async function RecoveryCodesPage() {
  await requireStep('done');

  const state = await getSignInState();

  if (!state?.hasTwoFactor) {
    redirect(Links.security.index);
  }

  return (
    <>
      <AuthHeader title="Save your recovery codes">
        They let you in if you lose your phone. Keep them somewhere safe, such as a password
        manager. New codes replace any you created before.
      </AuthHeader>
      <RecoveryCodes />
    </>
  );
}
