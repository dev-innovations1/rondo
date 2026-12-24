import type { Metadata } from 'next';
import { IncidentsPage } from '@/features/incidents/components/IncidentsPage';

export const metadata: Metadata = { title: 'Incidents' };

export default function IncidentsRoute() {
  return <IncidentsPage />;
}
