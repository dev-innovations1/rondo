import { requireStep } from '../queries/requireStep';
import { SignUpForm } from './SignUpForm';

export async function SignUpPage() {
  await requireStep('signIn');

  return <SignUpForm />;
}
