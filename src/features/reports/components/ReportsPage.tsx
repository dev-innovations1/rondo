import { ChartColumn } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function ReportsPage() {
  return (
    <>
      <PageHeader title="Reports" description="How your branches are doing over time" />
      <EmptyState
        icon={ChartColumn}
        title="No data to report yet"
        description="Reports fill in as your branches complete checks."
      />
    </>
  );
}
