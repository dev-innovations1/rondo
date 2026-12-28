import type { ReactNode } from 'react';
import { AppLayout } from '@/components/layouts/AppLayout';
import { signOut } from '@/features/auth/actions/session';
import { getAccount } from '@/features/auth/queries/getAccount';

export default async function AppRoutesLayout({ children }: { children: ReactNode }) {
  const account = await getAccount();

  return (
    <AppLayout account={account} onSignOut={signOut}>
      {children}
    </AppLayout>
  );
}
