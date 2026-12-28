import type { ReactNode } from 'react';
import { Logo } from '@/components/ui/Logo';
import { BrandRings } from './BrandRings';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-card lg:grid lg:grid-cols-2">
      <section className="flex flex-col justify-between gap-12 bg-sidebar px-6 py-5 text-white lg:sticky lg:top-0 lg:h-dvh lg:p-12">
        <Logo />
        <BrandRings className="hidden min-h-0 w-full max-w-105 shrink self-center lg:block" />
        <p className="hidden max-w-110 text-3xl leading-tight font-semibold tracking-tight lg:block">
          Every branch checked. Every problem has an owner.
        </p>
      </section>
      <main className="flex flex-1 justify-center px-6 py-12 lg:items-center">
        <div className="flex w-full max-w-100 flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
