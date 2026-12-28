import { Links } from '@/config/paths';
import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { SignOutButton } from './SignOutButton';
import { TwoFactorSetup } from './TwoFactorSetup';

export async function TwoFactorSetupPage() {
  const step = await requireStep('twoFactorSetup', 'done');

  return (
    <>
      <AuthHeader title="Connect your authenticator app">
        {step === 'done'
          ? 'Scan a QR code with Google Authenticator, 1Password or a similar app. It replaces any app you connected before.'
          : 'To protect your company’s data, your role signs in with a code as well as a password. Scan a QR code with Google Authenticator, 1Password or a similar app.'}
      </AuthHeader>
      <TwoFactorSetup />
      <div>
        {step === 'done' ? (
          <AuthLink href={Links.security.index}>Cancel</AuthLink>
        ) : (
          <SignOutButton>Sign in with another account</SignOutButton>
        )}
      </div>
    </>
  );
}
