import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { NewPasswordForm } from './NewPasswordForm';
import { SignOutButton } from './SignOutButton';

export async function NewPasswordPage() {
  await requireStep('newPassword');

  return (
    <>
      <AuthHeader title="Choose a new password">
        You’ll be signed out on every device and can sign in with the new password.
      </AuthHeader>
      <NewPasswordForm />
      <SignOutButton>Cancel and sign out</SignOutButton>
    </>
  );
}
