// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { TransportLogPanel, type TransportLogEntry } from './index';

const t0 = Date.UTC(2026, 0, 15, 9, 30, 0);
const entries: TransportLogEntry[] = [
  { id: 'e1', ts: t0, direction: 'out', channel: 'chat', label: 'send', sizeBytes: 182, payload: { type: 'message' } },
  { id: 'e2', ts: t0 + 412, payload: 'ping' },
];

beforeEach(() => {
  // jsdom has no Element.scrollTo.
  HTMLElement.prototype.scrollTo = vi.fn() as unknown as typeof HTMLElement.prototype.scrollTo;
});
afterEach(cleanup);

describe('TransportLogPanel (on ui-v2 Button)', () => {
  it('lists entries with time, direction, channel, label, size and the JSON payload', () => {
    const { container } = render(<TransportLogPanel entries={entries} />);
    expect(screen.getByText('Transport buffer (2)')).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const first = screen.getAllByRole('listitem')[0]!;
    expect(first.textContent).toContain('09:30:00.000');
    expect(first.textContent).toContain('out');
    expect(first.textContent).toContain('182b');
    expect(first.querySelector('pre')!.textContent).toBe(JSON.stringify({ type: 'message' }, null, 2));
    expect(container.firstElementChild!.classList[0]).toBe('abmex-TransportLogPanel');
  });

  it('shows the empty line, and hides Clear when read-only', () => {
    const { rerender } = render(<TransportLogPanel entries={[]} onClear={() => {}} />);
    expect(screen.getByText('No transport activity yet.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Clear buffer' })).toBeTruthy();
    rerender(<TransportLogPanel entries={[]} />);
    expect(screen.queryByRole('button', { name: 'Clear buffer' })).toBeNull();
  });

  it('clear is a two-step confirm: Cancel and Escape disarm, only Clear calls onClear', () => {
    const onClear = vi.fn();
    render(<TransportLogPanel entries={entries} onClear={onClear} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear buffer' }));
    expect(onClear).not.toHaveBeenCalled();
    expect(screen.getByRole('group', { name: 'Confirm clear transport buffer' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('group')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Clear buffer' }));
    fireEvent.keyDown(screen.getByRole('group'), { key: 'Escape' });
    expect(screen.queryByRole('group')).toBeNull();
    expect(onClear).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Clear buffer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('passes title, className, DOM attributes and ref to the root', () => {
    let node: HTMLElement | null = null;
    render(<TransportLogPanel entries={[]} title="Socket log" className="mine" id="tl" ref={(el) => { node = el; }} />);
    expect(screen.getByText('Socket log (0)')).toBeTruthy();
    expect(node!.id).toBe('tl');
    expect(node!.classList).toContain('mine');
    expect(node!.getAttribute('data-slot')).toBe('transport-log-panel');
  });
});
