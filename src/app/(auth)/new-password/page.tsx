import type { Metadata } from 'next';
import { NewPasswordPage } from '@/features/auth/components/NewPasswordPage';

export const metadata: Metadata = { title: 'New password' };

export default function NewPasswordRoute() {
  return <NewPasswordPage />;
}
