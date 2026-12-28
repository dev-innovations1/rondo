import type { Metadata } from 'next';
import { SignUpPage } from '@/features/auth/components/SignUpPage';

export const metadata: Metadata = { title: 'Create account' };

export default function SignUpRoute() {
  return <SignUpPage />;
}
