import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-13 w-full rounded-lg border border-input bg-card px-4 text-base text-card-foreground',
        'placeholder:text-muted-foreground/70',
        'focus-visible:outline-2 focus-visible:outline-offset-2',
        'aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  );
}
