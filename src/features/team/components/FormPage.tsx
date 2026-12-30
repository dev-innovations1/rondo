import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { Links } from '@/config/paths';

type FormPageProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function FormPage({ title, description, children }: FormPageProps) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div>
        <Link
          href={Links.team.index}
          className={buttonVariants({ variant: 'link', size: 'inline' })}
        >
          <ArrowLeft aria-hidden="true" />
          Team
        </Link>
        <PageHeader title={title} description={description} />
      </div>
      {children}
    </div>
  );
}
