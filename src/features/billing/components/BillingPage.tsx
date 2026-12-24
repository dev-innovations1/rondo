import { CreditCard } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function BillingPage() {
  return (
    <>
      <PageHeader title="Billing" description="Your plan, usage and invoices" />
      <EmptyState
        icon={CreditCard}
        title="No plan yet"
        description="Your subscription and invoices will appear here."
      />
    </>
  );
}
