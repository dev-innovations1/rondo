import type { Metadata } from 'next';
import { getAccount } from '@/features/auth/queries/getAccount';
import { EditBranchPage } from '@/features/team/components/EditBranchPage';

export const metadata: Metadata = { title: 'Edit branch' };

export default async function EditBranchRoute({ params }: PageProps<'/team/branches/[id]'>) {
  const { id } = await params;

  return <EditBranchPage viewer={await getAccount()} branchId={id} />;
}
