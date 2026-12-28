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
  security: { index: 'security' },
  signIn: { index: 'sign-in' },
  signUp: { index: 'sign-up' },
  forgotPassword: { index: 'forgot-password' },
  confirm: { index: 'confirm' },
  newPassword: { index: 'new-password' },
  createCompany: { index: 'create-company' },
  twoFactor: {
    index: 'two-factor',
    recovery: 'recovery',
    setup: 'setup',
    recoveryCodes: 'recovery-codes',
  },
} as const;

export const Links = getLinksFromPaths(Paths);

export const PUBLIC_LINKS: string[] = [
  Links.signIn.index,
  Links.signUp.index,
  Links.forgotPassword.index,
  Links.confirm.index,
];
