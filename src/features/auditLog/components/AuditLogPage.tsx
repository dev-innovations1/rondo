import { ScrollText } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function AuditLogPage() {
  return (
    <>
      <PageHeader title="Audit log" description="Every admin action in your company" />
      <EmptyState
        icon={ScrollText}
        title="No actions yet"
        description="Changes to people, checklists and billing will be recorded here."
      />
    </>
  );
}
