import { cn } from '@/lib/cn';

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-7.5 text-signal">
        <circle
          cx="16"
          cy="16"
          r="12"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeDasharray="58 18"
          strokeLinecap="round"
          transform="rotate(-40 16 16)"
        />
        <circle cx="16" cy="16" r="3.5" fill="currentColor" />
      </svg>
      <span className="text-xl font-bold tracking-tight">Rondo</span>
    </span>
  );
}
