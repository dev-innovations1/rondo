import type { Metadata } from 'next';
import { ForgotPasswordPage } from '@/features/auth/components/ForgotPasswordPage';

export const metadata: Metadata = { title: 'Reset password' };

export default function ForgotPasswordRoute() {
  return <ForgotPasswordPage />;
}
