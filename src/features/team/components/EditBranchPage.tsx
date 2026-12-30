import { notFound } from 'next/navigation';
import { archiveBranch, renameBranch, restoreBranch } from '../actions/branches';
import { getBranches } from '../queries/getTeam';
import type { Viewer } from '../types';
import { BranchForm } from './BranchForm';
import { ConfirmAction } from './ConfirmAction';
import { FormPage } from './FormPage';

export async function EditBranchPage({ viewer, branchId }: { viewer: Viewer; branchId: string }) {
  if (viewer.role !== 'owner') {
    notFound();
  }

  const branch = (await getBranches(viewer.companyId)).find(({ id }) => id === branchId);

  if (!branch) {
    notFound();
  }

  return (
    <FormPage title={branch.name}>
      <BranchForm
        action={renameBranch.bind(null, branch.id)}
        initialName={branch.name}
        submitLabel="Save"
      />
      {branch.isArchived ? (
        <ConfirmAction
          id={branch.id}
          title="Restore branch"
          description="You’ll be able to invite people to it again."
          label="Restore"
          confirmLabel="Restore branch"
          action={restoreBranch}
        />
      ) : (
        <ConfirmAction
          id={branch.id}
          title="Archive branch"
          description="For a branch you’ve closed. Nobody new can be invited to it. You can restore it later."
          label="Archive"
          confirmLabel="Archive branch"
          action={archiveBranch}
        />
      )}
    </FormPage>
  );
}
