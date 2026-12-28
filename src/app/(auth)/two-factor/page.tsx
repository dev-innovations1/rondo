import type { Metadata } from 'next';
import { TwoFactorPage } from '@/features/auth/components/TwoFactorPage';

export const metadata: Metadata = { title: 'Enter code' };

export default function TwoFactorRoute() {
  return <TwoFactorPage />;
}
