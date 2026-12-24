import { ListTodo } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function TasksPage() {
  return (
    <>
      <PageHeader title="Tasks" description="Who fixes what, and by when" />
      <EmptyState
        icon={ListTodo}
        title="No tasks yet"
        description="Tasks from incidents and failed checks will appear here."
      />
    </>
  );
}
