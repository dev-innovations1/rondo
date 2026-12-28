import { Links } from '@/config/paths';
import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { RecoveryCodeForm } from './RecoveryCodeForm';

export async function RecoveryCodePage() {
  await requireStep('twoFactorCode');

  return (
    <>
      <AuthHeader title="Use a recovery code">
        Enter one of the codes you saved when you set up two-factor sign-in. Each works once.
      </AuthHeader>
      <RecoveryCodeForm />
      <div>
        <AuthLink href={Links.twoFactor.index}>Use your authenticator app</AuthLink>
      </div>
    </>
  );
}
