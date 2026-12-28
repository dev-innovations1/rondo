import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { Links } from '@/config/paths';
import { getInitials } from '@/lib/getInitials';
import type { Database } from '@/types/database';

export type Account = {
  name: string;
  role: Database['public']['Enums']['member_role'];
  companyName: string;
};

const ROLE_LABELS: Record<Account['role'], string> = {
  owner: 'Owner',
  manager: 'Manager',
  worker: 'Worker',
  auditor: 'Auditor',
};

type AccountPanelProps = {
  account: Account;
  onSignOut: () => Promise<void>;
};

export function AccountPanel({ account, onSignOut }: AccountPanelProps) {
  return (
    <div className="flex items-center gap-1">
      <Link
        href={Links.security.index}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-signal"
      >
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-signal text-xs font-bold text-signal-foreground"
        >
          {getInitials(account.name)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-white">{account.name}</span>
          <span className="truncate text-xs">{account.companyName}</span>
          <span className="text-xs text-sidebar-muted">{ROLE_LABELS[account.role]}</span>
        </span>
        <span className="sr-only">Security settings</span>
      </Link>
      <form action={onSignOut}>
        <SubmitButton
          variant="ghost"
          size="icon"
          aria-label="Sign out"
          title="Sign out"
          className="hover:bg-sidebar-hover hover:text-white focus-visible:outline-signal"
        >
          <LogOut aria-hidden="true" />
        </SubmitButton>
      </form>
    </div>
  );
}
