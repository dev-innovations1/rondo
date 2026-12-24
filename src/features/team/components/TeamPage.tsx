import { Users } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function TeamPage() {
  return (
    <>
      <PageHeader title="Team" description="People, roles and branches" />
      <EmptyState
        icon={Users}
        title="No people yet"
        description="Invite managers, workers and auditors to your company."
      />
    </>
  );
}
