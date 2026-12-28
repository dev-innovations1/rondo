import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type NoticeProps = {
  tone: 'success' | 'error';
  children: ReactNode;
};

export function Notice({ tone, children }: NoticeProps) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg px-4 py-3 text-[15px] leading-relaxed font-medium',
        tone === 'error'
          ? 'bg-destructive/10 text-destructive'
          : 'bg-accent text-accent-foreground',
      )}
    >
      {children}
    </p>
  );
}
