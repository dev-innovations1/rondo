import { Badge } from '@/components/ui/Badge';
import { Cell, ColumnHeader, RowHeader, Table } from '@/components/ui/Table';
import { ROLE_LABELS } from '@/config/roles';
import type { Branch, Invitation } from '../types';
import { getBranchLabel } from '../utils/getBranchLabel';
import { InvitationActions } from './InvitationActions';
import { ROLE_TONES } from './roleTones';

type InvitationsTableProps = {
  invitations: Invitation[];
  branches: Branch[];
  canEdit: boolean;
};

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

function Expiry({ expiresAt }: { expiresAt: string }) {
  const date = new Date(expiresAt);

  if (date <= new Date()) {
    return <Badge tone="destructive">Expired</Badge>;
  }

  return <time dateTime={expiresAt}>{DATE_FORMAT.format(date)}</time>;
}

export function InvitationsTable({ invitations, branches, canEdit }: InvitationsTableProps) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold tracking-tight">Waiting for an answer</h2>
      <Table className="min-w-215">
        <thead>
          <tr>
            <ColumnHeader className="w-[32%]">Email</ColumnHeader>
            <ColumnHeader className="w-[12%]">Role</ColumnHeader>
            <ColumnHeader>Branch</ColumnHeader>
            <ColumnHeader className="w-[12%]">Works until</ColumnHeader>
            {canEdit && <ColumnHeader className="w-[24%] text-right">Actions</ColumnHeader>}
          </tr>
        </thead>
        <tbody>
          {invitations.map(({ id, email, role, branchIds, expiresAt }) => (
            <tr key={id}>
              <RowHeader className="break-words">{email}</RowHeader>
              <Cell>
                <Badge tone={ROLE_TONES[role]}>{ROLE_LABELS[role]}</Badge>
              </Cell>
              <Cell className="break-words">{getBranchLabel(role, branchIds, branches)}</Cell>
              <Cell>
                <Expiry expiresAt={expiresAt} />
              </Cell>
              {canEdit && (
                <Cell className="py-1">
                  <InvitationActions id={id} email={email} />
                </Cell>
              )}
            </tr>
          ))}
        </tbody>
      </Table>
    </section>
  );
}
