import type { ReactNode } from 'react';

type AuthHeaderProps = {
  title: string;
  children?: ReactNode;
};

export function AuthHeader({ title, children }: AuthHeaderProps) {
  return (
    <header className="flex flex-col gap-2.5">
      <h1 className="text-[34px] leading-tight font-semibold tracking-tight">{title}</h1>
      {children && <p className="leading-normal text-muted-foreground">{children}</p>}
    </header>
  );
}
