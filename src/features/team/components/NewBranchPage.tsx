import { notFound } from 'next/navigation';
import { addBranch } from '../actions/branches';
import type { Viewer } from '../types';
import { BranchForm } from './BranchForm';
import { FormPage } from './FormPage';

export function NewBranchPage({ viewer }: { viewer: Viewer }) {
  if (viewer.role !== 'owner') {
    notFound();
  }

  return (
    <FormPage title="Add branch" description="A café, shop, site or any other place you run.">
      <BranchForm action={addBranch.bind(null, viewer.companyId)} submitLabel="Add branch" />
    </FormPage>
  );
}
