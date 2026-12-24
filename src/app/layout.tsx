import type { Metadata } from 'next';
import { Onest } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const onest = Onest({
  variable: '--font-onest',
  subsets: ['latin', 'cyrillic'],
});

export const metadata: Metadata = {
  title: { default: 'Rondo', template: '%s | Rondo' },
  description: 'Inspections, incidents and tasks for companies with many branches.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={onest.variable}>
      <body>{children}</body>
    </html>
  );
}
