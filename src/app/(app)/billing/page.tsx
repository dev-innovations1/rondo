import type { Metadata } from 'next';
import { BillingPage } from '@/features/billing/components/BillingPage';

export const metadata: Metadata = { title: 'Billing' };

export default function BillingRoute() {
  return <BillingPage />;
}
