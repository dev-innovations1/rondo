import { getLinksFromPaths } from '@/lib/getLinksFromPaths';

export const Paths = {
  index: '/',
  checklists: { index: 'checklists' },
  incidents: { index: 'incidents' },
  tasks: { index: 'tasks' },
  reports: { index: 'reports' },
  team: { index: 'team' },
  auditLog: { index: 'audit-log' },
  billing: { index: 'billing' },
} as const;

export const Links = getLinksFromPaths(Paths);
