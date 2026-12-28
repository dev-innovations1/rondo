import { Notice } from '@/components/ui/Notice';
import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { SignInForm } from './SignInForm';

export async function SignInPage({ isPasswordChanged }: { isPasswordChanged: boolean }) {
  await requireStep('signIn');

  return (
    <>
      <AuthHeader title="Sign in">Welcome back to Rondo.</AuthHeader>
      {isPasswordChanged && (
        <Notice tone="success">Your password is changed. Sign in with the new one.</Notice>
      )}
      <SignInForm />
    </>
  );
}
