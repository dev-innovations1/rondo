import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NAVIGATION } from '@/config/navigation';
import { AppNavigation } from './AppNavigation';

const usePathname = vi.hoisted(() => vi.fn<() => string>());

vi.mock('next/navigation', () => ({ usePathname }));

describe('AppNavigation', () => {
  beforeEach(() => {
    usePathname.mockReturnValue('/');
  });

  it('links to every section', () => {
    render(<AppNavigation />);

    for (const { label, href } of NAVIGATION) {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href);
    }
  });

  it('marks only the current section, also on its nested pages', () => {
    usePathname.mockReturnValue('/incidents/42');
    render(<AppNavigation />);

    const current = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');

    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent('Incidents');
  });
});
