// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from 'react-aria-components';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Link } from './index';
import manifest from './Link.manifest.json';

afterEach(cleanup);

describe('Link (atom on RAC Link)', () => {
  it('renders an <a> with href and no provider; identity and tokens', () => {
    const { container } = render(<Link href="/docs">Docs</Link>);
    expectAnatomy(container, manifest, { all: true });
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.tagName).toBe('A');
    expect(link.classList).toContain('text-link');
  });

  it('keyboard: Tab focuses, Enter navigates through RAC RouterProvider (client routing), Tab leaves', async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(<RouterProvider navigate={navigate}><Link href="/settings">Settings</Link><button type="button">After</button></RouterProvider>);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(navigate.mock.calls[0]?.[0]).toBe('/settings');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('without href it is a role="link" span that fires onPress; isDisabled blocks it', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<><Link onPress={onPress}>Act</Link><Link isDisabled onPress={onPress}>Off</Link></>);
    await user.click(screen.getByText('Act'));
    await user.click(screen.getByText('Off'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Act').tagName).toBe('SPAN');
  });
});
