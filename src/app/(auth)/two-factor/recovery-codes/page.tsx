import type { Metadata } from 'next';
import { RecoveryCodesPage } from '@/features/auth/components/RecoveryCodesPage';

export const metadata: Metadata = { title: 'Recovery codes' };

export default function RecoveryCodesRoute() {
  return <RecoveryCodesPage />;
}
