import { requireStep } from '../queries/requireStep';
import { AuthHeader } from './AuthHeader';
import { CreateCompanyForm } from './CreateCompanyForm';
import { SignOutButton } from './SignOutButton';

export async function CreateCompanyPage() {
  await requireStep('createCompany');

  return (
    <>
      <AuthHeader title="Name your company">You’ll be its owner.</AuthHeader>
      <CreateCompanyForm />
      <SignOutButton>Sign in with another account</SignOutButton>
    </>
  );
}
