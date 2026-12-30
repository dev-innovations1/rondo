import { requireStep } from '../queries/requireStep';
import { SignUpForm } from './SignUpForm';

export async function SignUpPage({ invitedEmail }: { invitedEmail?: string }) {
  await requireStep('signIn');

  return <SignUpForm invitedEmail={invitedEmail} />;
}
