import type { ReactNode } from 'react';
import { Logo } from '@/components/ui/Logo';
import { AppNavigation } from './AppNavigation';

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-3 bg-sidebar px-3 py-4 text-sidebar-foreground lg:sticky lg:top-0 lg:h-dvh lg:gap-6 lg:py-6">
        <Logo className="px-3 text-white" />
        <AppNavigation />
      </aside>
      <main className="flex min-w-0 flex-col gap-6 px-4 py-8 sm:px-8 lg:px-10 lg:py-9">
        {children}
      </main>
    </div>
  );
}
