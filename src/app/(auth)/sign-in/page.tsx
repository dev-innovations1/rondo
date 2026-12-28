import type { Metadata } from 'next';
import { SignInPage } from '@/features/auth/components/SignInPage';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignInRoute({ searchParams }: PageProps<'/sign-in'>) {
  const { password } = await searchParams;

  return <SignInPage isPasswordChanged={password === 'changed'} />;
}
