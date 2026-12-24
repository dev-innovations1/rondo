import { SquareCheck } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function ChecklistsPage() {
  return (
    <>
      <PageHeader title="Checklists" description="What each branch checks, and when" />
      <EmptyState
        icon={SquareCheck}
        title="No checklists yet"
        description="Create a checklist to tell your branches what to check and how often."
      />
    </>
  );
}
