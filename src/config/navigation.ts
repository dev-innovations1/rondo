import {
  ChartColumn,
  CreditCard,
  House,
  ListTodo,
  type LucideIcon,
  ScrollText,
  SquareCheck,
  TriangleAlert,
  Users,
} from 'lucide-react';
import { Links } from './paths';

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const NAVIGATION: NavigationItem[] = [
  { label: 'Overview', href: Links.index, icon: House },
  { label: 'Checklists', href: Links.checklists.index, icon: SquareCheck },
  { label: 'Incidents', href: Links.incidents.index, icon: TriangleAlert },
  { label: 'Tasks', href: Links.tasks.index, icon: ListTodo },
  { label: 'Reports', href: Links.reports.index, icon: ChartColumn },
  { label: 'Team', href: Links.team.index, icon: Users },
  { label: 'Audit log', href: Links.auditLog.index, icon: ScrollText },
  { label: 'Billing', href: Links.billing.index, icon: CreditCard },
];
