import { notFound } from 'next/navigation';
import { getBranches } from '../queries/getTeam';
import type { Viewer } from '../types';
import { FormPage } from './FormPage';
import { InvitePersonForm } from './InvitePersonForm';

export async function InvitePersonPage({ viewer }: { viewer: Viewer }) {
  if (viewer.role !== 'owner') {
    notFound();
  }

  const branches = await getBranches(viewer.companyId);

  return (
    <FormPage title="Invite person" description="They’ll get an email with a link to join.">
      <InvitePersonForm
        companyId={viewer.companyId}
        branches={branches.filter(({ isArchived }) => !isArchived)}
      />
    </FormPage>
  );
}
