// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { AdapterProvider, type TransportDebugAdapter, type TransportDebugEntry } from '../AdapterProvider';
import { useChatPaneController } from './index';

afterEach(cleanup);

const history = [{ id: 'm1' }, { id: 'm2' }];

function createBuffer() {
  let entries: readonly TransportDebugEntry[] = [];
  const listeners = new Set<(e: readonly TransportDebugEntry[]) => void>();
  const emit = () => listeners.forEach((cb) => cb(entries));
  const adapter: TransportDebugAdapter & { push(entry: TransportDebugEntry): void } = {
    entries: () => entries,
    subscribe: (cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    clear: () => { entries = []; emit(); },
    push: (entry) => { entries = [...entries, entry]; emit(); },
  };
  return adapter;
}

const entry = (id: string, scopeId?: string): TransportDebugEntry => ({ id, ts: 1, payload: {}, ...(scopeId ? { scopeId } : {}) });
const wrap = (adapter: TransportDebugAdapter) => ({ children }: { children: ReactNode }) => <AdapterProvider value={{ transportDebug: adapter }}>{children}</AdapterProvider>;

describe('useChatPaneController', () => {
  it('without a provider: history passes through, no adapter, no entries, JSON view toggles per mount', () => {
    const { result } = renderHook(() => useChatPaneController({ history }));
    expect(result.current.history).toBe(history);
    expect(result.current.transportAdapter).toBeUndefined();
    expect(result.current.clearTransport).toBeUndefined();
    expect(result.current.transportEntries).toEqual([]);
    expect(result.current.isJsonFormat).toBe(false);
    act(() => result.current.toggleJsonFormat());
    expect(result.current.isJsonFormat).toBe(true);
  });

  it('controlled JSON view: the flag wins and the toggle calls the host', () => {
    const onToggle = vi.fn();
    const { result } = renderHook(() => useChatPaneController({ history, jsonFormat: true, onToggleJsonFormat: onToggle }));
    expect(result.current.isJsonFormat).toBe(true);
    act(() => result.current.toggleJsonFormat());
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(result.current.isJsonFormat).toBe(true);
  });

  it('follows the adapter buffer and clears it through the bound clear', () => {
    const buffer = createBuffer();
    const { result } = renderHook(() => useChatPaneController({ history }), { wrapper: wrap(buffer) });
    expect(result.current.transportEntries).toEqual([]);
    act(() => buffer.push(entry('e1')));
    expect(result.current.transportEntries.map((e) => e.id)).toEqual(['e1']);
    const { clearTransport } = result.current;
    act(() => clearTransport?.());
    expect(result.current.transportEntries).toEqual([]);
  });

  it('scopeId: a scope shows its own and unattributed entries, null only unattributed, undefined everything', () => {
    const buffer = createBuffer();
    buffer.push(entry('c1', 'c1'));
    buffer.push(entry('c2', 'c2'));
    buffer.push(entry('free'));
    const ids = (scopeId: string | null | undefined) => renderHook(() => useChatPaneController({ history, scopeId }), { wrapper: wrap(buffer) }).result.current.transportEntries.map((e) => e.id);
    expect(ids('c1')).toEqual(['c1', 'free']);
    expect(ids(null)).toEqual(['free']);
    expect(ids(undefined)).toEqual(['c1', 'c2', 'free']);
  });
});
