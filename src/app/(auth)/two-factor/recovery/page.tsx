import type { Metadata } from 'next';
import { RecoveryCodePage } from '@/features/auth/components/RecoveryCodePage';

export const metadata: Metadata = { title: 'Recovery code' };

export default function RecoveryCodeRoute() {
  return <RecoveryCodePage />;
}
