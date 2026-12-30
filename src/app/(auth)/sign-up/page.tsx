import type { Metadata } from 'next';
import { SignUpPage } from '@/features/auth/components/SignUpPage';

export const metadata: Metadata = { title: 'Create account' };

export default async function SignUpRoute({ searchParams }: PageProps<'/sign-up'>) {
  const { email } = await searchParams;

  return <SignUpPage invitedEmail={typeof email === 'string' ? email : undefined} />;
}
