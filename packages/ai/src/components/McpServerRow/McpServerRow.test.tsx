// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { McpServerRow } from './index';

afterEach(cleanup);

const row = (ui: React.ReactElement) => render(<ul>{ui}</ul>);

describe('McpServerRow (on ui-v2 StatusDot)', () => {
  it('ready: names the dot, pluralises the tool count', () => {
    const { rerender } = row(<McpServerRow server={{ id: 'a', name: 'server-a', status: 'ready', toolCount: 3 }} />);
    const item = screen.getByRole('listitem');
    expect(item.classList).toContain('abmex-McpServerRow');
    expect(item.getAttribute('data-status')).toBe('ready');
    expect(screen.getByRole('img', { name: 'server-a: ready' })).toBeTruthy();
    expect(screen.getByText('3 tools')).toBeTruthy();
    rerender(<ul><McpServerRow server={{ id: 'a', name: 'server-a', status: 'ready', toolCount: 1 }} /></ul>);
    expect(screen.getByText('1 tool')).toBeTruthy();
  });

  it('connecting pulses the dot; error shows its message with a title', () => {
    const { rerender } = row(<McpServerRow server={{ id: 'a', name: 'server-a', status: 'connecting' }} />);
    expect(screen.getByRole('img').className).toContain('animate-pulse-subtle');
    expect(screen.queryByText(/tool/)).toBeNull();
    rerender(<ul><McpServerRow server={{ id: 'a', name: 'server-a', status: 'error', error: 'Connection refused' }} /></ul>);
    expect(screen.getByText('Connection refused').getAttribute('title')).toBe('Connection refused');
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLLIElement | null = null;
    row(<McpServerRow server={{ id: 'a', name: 's', status: 'idle' }} className="mine" id="r" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByRole('listitem'));
    expect(node!.id).toBe('r');
    expect(node!.classList).toContain('mine');
  });
});
