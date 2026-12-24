import { TriangleAlert } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function IncidentsPage() {
  return (
    <>
      <PageHeader title="Incidents" description="Problems reported by your branches" />
      <EmptyState
        icon={TriangleAlert}
        title="No incidents yet"
        description="When someone reports a problem, it will appear here with its task."
      />
    </>
  );
}
