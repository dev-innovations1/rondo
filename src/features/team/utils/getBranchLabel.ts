import { needsBranches, type Role } from '@/config/roles';
import type { Branch } from '../types';

export function getBranchLabel(role: Role, branchIds: string[], branches: Branch[]): string {
  if (!needsBranches(role)) {
    return role === 'auditor' ? 'All branches, read only' : 'All branches';
  }

  const names = branches.filter(({ id }) => branchIds.includes(id)).map(({ name }) => name);

  if (names.length < branchIds.length) {
    names.push(names.length > 0 ? 'other branches' : 'Other branches');
  }

  return names.join(', ') || 'No branch';
}
