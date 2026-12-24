import type { Metadata } from 'next';
import { OverviewPage } from '@/features/overview/components/OverviewPage';

export const metadata: Metadata = { title: 'Overview' };

export default function OverviewRoute() {
  return <OverviewPage />;
}
