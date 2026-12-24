import { House } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" description="What needs attention across your branches" />
      <EmptyState
        icon={House}
        title="Nothing to show yet"
        description="Checks, incidents and overdue tasks will appear here once your branches start working."
      />
    </>
  );
}
