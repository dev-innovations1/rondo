import type { Database } from '@/types/database';

export type Role = Database['public']['Enums']['member_role'];

export const ROLES = ['owner', 'manager', 'worker', 'auditor'] as const satisfies Role[];

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'Owner',
  manager: 'Manager',
  worker: 'Worker',
  auditor: 'Auditor',
};

export function needsBranches(role: Role): boolean {
  return role === 'manager' || role === 'worker';
}
