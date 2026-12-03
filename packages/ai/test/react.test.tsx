// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Client } from '../src/client/client.js';
import { useConversation } from '../src/react/index.js';

describe('React projections', () => {
  it('serializes overlapping conversation refolds', async () => {
    const rows = [
      {
        seq: 1,
        aggregate: 'conv:c1',
        type: 'conversation.created',
        v: 1,
        ts: 1,
        payload: { conversationId: 'c1', title: 'A' },
        hash: 'h',
      },
    ];
    const releases: Array<() => void> = [];
    const readAggregate = vi.fn(() => new Promise<typeof rows>((resolve) => releases.push(() => resolve(rows))));
    let notify: ((change: { kind: 'append'; aggregate: string; seq: number }) => void) | undefined;
    const client = {
      log: { readAggregate },
      subscribe(cb: typeof notify) {
        notify = cb;
        return () => undefined;
      },
    } as unknown as Client;
    const { result } = renderHook(() => useConversation(client, 'c1'));
    await waitFor(() => expect(readAggregate).toHaveBeenCalledTimes(1));
    act(() => {
      notify?.({ kind: 'append', aggregate: 'conv:c1', seq: 1 });
      notify?.({ kind: 'append', aggregate: 'conv:c1', seq: 1 });
      releases.shift()?.();
    });
    await waitFor(() => expect(readAggregate).toHaveBeenCalledTimes(2));
    await act(async () => releases.shift()?.());
    await waitFor(() => expect(result.current?.messages).toHaveLength(0));
    expect(result.current?.title).toBe('A');
    act(() => notify?.({ kind: 'append', aggregate: 'conv:c1', seq: 2 }));
    await waitFor(() => expect(readAggregate).toHaveBeenCalledTimes(3));
    await act(async () => releases.shift()?.());
  });
});
