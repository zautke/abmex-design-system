// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { McpServerList } from './index';

afterEach(cleanup);

const SERVERS = [
  { id: 'a', name: 'server-a', status: 'ready', toolCount: 3 },
  { id: 'b', name: 'server-b', status: 'error', error: 'Connection refused' },
] as const;

describe('McpServerList (rows on ui-v2 StatusDot)', () => {
  it('renders one row per server inside a list', () => {
    render(<McpServerList servers={SERVERS} />);
    const list = screen.getByRole('list');
    expect(list.classList).toContain('abmex-McpServerList');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('server-b')).toBeTruthy();
  });

  it('empty: shows the default or a custom message instead of a list', () => {
    const { rerender } = render(<McpServerList servers={[]} />);
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByText('No servers connected yet.')).toBeTruthy();
    rerender(<McpServerList servers={[]} emptyMessage="Add a server." />);
    expect(screen.getByText('Add a server.')).toBeTruthy();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLElement | null = null;
    render(<McpServerList servers={SERVERS} className="mine" id="l" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByRole('list'));
    expect(node!.id).toBe('l');
    expect(node!.classList).toContain('mine');
  });
});
