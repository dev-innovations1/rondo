import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { Links } from '@/config/paths';
import { getTwoFactorStatus } from '../queries/getTwoFactorStatus';

type SettingProps = {
  title: string;
  description: string;
  action: ReactNode;
};

function Setting({ title, description, action }: SettingProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 p-6">
      <div className="min-w-0 flex-1 basis-72">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-[15px] text-muted-foreground">{description}</p>
      </div>
      {action}
    </li>
  );
}

export async function SecurityPage() {
  const { isOn, remainingCodes } = await getTwoFactorStatus();

  return (
    <>
      <PageHeader title="Security" description="How you sign in to Rondo" />
      <ul className="max-w-3xl divide-y rounded-xl border bg-card">
        <Setting
          title="Authenticator app"
          description={
            isOn
              ? 'On. Signing in needs a code from your app.'
              : 'Off. Turn it on to protect your account if someone learns your password.'
          }
          action={
            <Link
              href={Links.twoFactor.setup}
              className={buttonVariants({ variant: isOn ? 'outline' : 'default' })}
            >
              {isOn ? 'Connect a new app' : 'Turn on'}
            </Link>
          }
        />
        {isOn && (
          <Setting
            title="Recovery codes"
            description={
              remainingCodes > 0
                ? `${remainingCodes} left. Use one to sign in without your phone.`
                : 'None left. Without them, losing your phone locks you out.'
            }
            action={
              <Link
                href={Links.twoFactor.recoveryCodes}
                className={buttonVariants({ variant: remainingCodes > 0 ? 'outline' : 'default' })}
              >
                Create new codes
              </Link>
            }
          />
        )}
      </ul>
    </>
  );
}
