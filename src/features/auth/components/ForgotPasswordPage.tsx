import { requireStep } from '../queries/requireStep';
import { ForgotPasswordForm } from './ForgotPasswordForm';

export async function ForgotPasswordPage() {
  await requireStep('signIn');

  return <ForgotPasswordForm />;
}
