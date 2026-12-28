import type { ReactNode } from 'react';
import { AuthLayout } from '@/features/auth/components/AuthLayout';

export default function AuthRoutesLayout({ children }: { children: ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
