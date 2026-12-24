import type { Metadata } from 'next';
import { ChecklistsPage } from '@/features/checklists/components/ChecklistsPage';

export const metadata: Metadata = { title: 'Checklists' };

export default function ChecklistsRoute() {
  return <ChecklistsPage />;
}
