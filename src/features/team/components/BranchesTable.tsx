import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/Button';
import { Cell, ColumnHeader, RowHeader, Table } from '@/components/ui/Table';
import { Links } from '@/config/paths';
import type { Branch, Person } from '../types';

type BranchesTableProps = {
  branches: Branch[];
  people: Person[];
  canEdit: boolean;
};

export function BranchesTable({ branches, people, canEdit }: BranchesTableProps) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold tracking-tight">Branches</h2>
      <Table>
        <thead>
          <tr>
            <ColumnHeader className="w-[50%]">Branch</ColumnHeader>
            <ColumnHeader>Managers and workers</ColumnHeader>
            {canEdit && <ColumnHeader className="w-[20%] text-right">Actions</ColumnHeader>}
          </tr>
        </thead>
        <tbody>
          {branches.map(({ id, name, isArchived }) => (
            <tr key={id}>
              <RowHeader className="break-words">
                <span className="mr-2">{name}</span>
                {isArchived && <Badge tone="neutral">Archived</Badge>}
              </RowHeader>
              <Cell>{people.filter(({ branchIds }) => branchIds.includes(id)).length}</Cell>
              {canEdit && (
                <Cell className="py-1 text-right">
                  <Link
                    href={`${Links.team.branches}/${id}`}
                    aria-label={`Edit ${name}`}
                    className={buttonVariants({ variant: 'link', size: 'inline' })}
                  >
                    Edit
                  </Link>
                </Cell>
              )}
            </tr>
          ))}
        </tbody>
      </Table>
    </section>
  );
}
