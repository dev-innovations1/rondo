import type { ReactNode } from 'react';
import { AppLayout } from '@/components/layouts/AppLayout';

export default function AppRoutesLayout({ children }: { children: ReactNode }) {
  return <AppLayout>{children}</AppLayout>;
}
