import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card p-2">
      <table
        className={cn(
          'w-full table-fixed border-separate border-spacing-0 text-left text-sm tabular-nums',
          '[&_tbody_tr:last-child>*]:border-b-0',
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function ColumnHeader({ className, ...props }: ComponentProps<'th'>) {
  return (
    <th
      scope="col"
      className={cn('border-b px-4 py-3 text-xs font-semibold text-muted-foreground', className)}
      {...props}
    />
  );
}

export function RowHeader({ className, ...props }: ComponentProps<'th'>) {
  return (
    <th scope="row" className={cn('border-b px-4 py-3 font-semibold', className)} {...props} />
  );
}

export function Cell({ className, ...props }: ComponentProps<'td'>) {
  return <td className={cn('border-b px-4 py-3', className)} {...props} />;
}
