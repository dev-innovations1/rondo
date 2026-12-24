'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAVIGATION } from '@/config/navigation';
import { cn } from '@/lib/cn';
import { isActivePath } from '@/lib/isActivePath';

export function AppNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex gap-1 overflow-x-auto p-1 lg:flex-col">
      {NAVIGATION.map(({ label, href, icon: Icon }) => {
        const isActive = isActivePath(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex h-11 shrink-0 items-center gap-3 rounded-lg px-3.5 text-sm transition-colors',
              'focus-visible:outline-2 focus-visible:outline-signal',
              isActive
                ? 'bg-signal font-semibold text-signal-foreground'
                : 'font-medium hover:bg-sidebar-hover hover:text-white',
            )}
          >
            <Icon aria-hidden="true" className="size-4.5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
