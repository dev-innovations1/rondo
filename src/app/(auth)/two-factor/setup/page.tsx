import type { Metadata } from 'next';
import { TwoFactorSetupPage } from '@/features/auth/components/TwoFactorSetupPage';

export const metadata: Metadata = { title: 'Set up two-factor sign-in' };

export default function TwoFactorSetupRoute() {
  return <TwoFactorSetupPage />;
}
