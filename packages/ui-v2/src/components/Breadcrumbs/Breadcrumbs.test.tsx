// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Link } from '../Link';
import { Breadcrumbs } from './index';
import manifest from './Breadcrumbs.manifest.json';

afterEach(cleanup);

describe('Breadcrumbs (atom with parts on RAC Breadcrumbs)', () => {
  it('an ordered list; RAC marks the last ABMEX Link current through LinkContext (CCC-7)', () => {
    const { container } = render(
      <Breadcrumbs>
        <Breadcrumbs.Item id="home"><Link href="/">Home</Link></Breadcrumbs.Item>
        <Breadcrumbs.Item id="docs"><Link href="/docs">Docs</Link></Breadcrumbs.Item>
      </Breadcrumbs>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(container.querySelector('ol')).toBeTruthy();
    expect(screen.getByText('Docs').getAttribute('aria-current')).toBe('page');
    expect(screen.getByText('Home').hasAttribute('aria-current')).toBe(false);
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Breadcrumbs.Item>x</Breadcrumbs.Item>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
