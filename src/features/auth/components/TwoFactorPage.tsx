import { Links } from '@/config/paths';
import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { SignOutButton } from './SignOutButton';
import { TwoFactorCodeForm } from './TwoFactorCodeForm';

export async function TwoFactorPage() {
  await requireStep('twoFactorCode');

  return (
    <>
      <AuthHeader title="Enter your code">
        Open your authenticator app and type the 6-digit code for Rondo.
      </AuthHeader>
      <TwoFactorCodeForm />
      <div className="flex flex-col items-start gap-1">
        <AuthLink href={Links.twoFactor.recovery}>Use a recovery code</AuthLink>
        <SignOutButton>Sign in with another account</SignOutButton>
      </div>
    </>
  );
}
