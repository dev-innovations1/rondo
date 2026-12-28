import type { Metadata } from 'next';
import { SecurityPage } from '@/features/auth/components/SecurityPage';

export const metadata: Metadata = { title: 'Security' };

export default function SecurityRoute() {
  return <SecurityPage />;
}
