import { describe, expect, it } from 'vitest';
import { getLinksFromPaths } from './getLinksFromPaths';

describe('getLinksFromPaths', () => {
  it('builds absolute links from nested relative paths', () => {
    const links = getLinksFromPaths({
      index: '/',
      login: 'login',
      tasks: { index: 'tasks', archive: 'archive' },
    });

    expect(links).toEqual({
      index: '/',
      login: '/login',
      tasks: { index: '/tasks', archive: '/tasks/archive' },
    });
  });
});
