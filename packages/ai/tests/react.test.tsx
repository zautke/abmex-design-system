// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Client } from '../src/client/client.js';
import { useConversation, useConversationList, useKv, usePending } from '../src/react/index.js';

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

  it('publishes a new conversation view per update and never mutates an earlier one', async () => {
    const r = (seq: number, type: string, payload: Record<string, unknown>) => ({ seq, aggregate: 'conv:c1', type, v: 1, ts: seq, payload: { conversationId: 'c1', ...payload }, hash: 'h' });
    const all = [
      r(1, 'message.appended', { messageId: 'u1', role: 'user', text: 'q' }),
      r(2, 'message.appended', { messageId: 'a1', role: 'assistant', turnId: 't1' }),
      r(3, 'part.appended', { messageId: 'a1', partId: 'p1', kind: 'text' }),
      r(4, 'part.delta', { messageId: 'a1', partId: 'p1', offset: 0, text: 'a' }),
      r(5, 'part.delta', { messageId: 'a1', partId: 'p1', offset: 1, text: 'b' }),
    ];
    let visible = 4;
    const readAggregate = vi.fn(async (_aggregate: string, after = 0) => all.slice(0, visible).filter((x) => x.seq > after));
    let notify: ((change: { kind: 'append'; aggregate: string; seq: number }) => void) | undefined;
    const client = {
      log: { readAggregate },
      subscribe(cb: typeof notify) {
        notify = cb;
        return () => undefined;
      },
    } as unknown as Client;
    const { result } = renderHook(() => useConversation(client, 'c1'));
    await waitFor(() => expect(result.current?.messages[1]?.parts[0]?.text).toBe('a'));
    const first = result.current!;
    const [user1, assistant1] = first.messages;
    visible = 5;
    act(() => notify?.({ kind: 'append', aggregate: 'conv:c1', seq: 5 }));
    await waitFor(() => expect(result.current?.messages[1]?.parts[0]?.text).toBe('ab'));
    const second = result.current!;
    expect(second).not.toBe(first);
    expect(second.messages).not.toBe(first.messages);
    expect(second.messages[1]).not.toBe(assistant1);
    expect(second.messages[0]).toBe(user1); // untouched message keeps its identity
    expect(assistant1!.parts[0]!.text).toBe('a'); // the earlier view is unchanged
    expect(first.throughSeq).toBe(4);
  });

  it('serializes overlapping key/value refolds so settings never move backwards', async () => {
    const batches = [
      [{ seq: 1, aggregate: 'app', type: 'kv.set', v: 1, ts: 1, payload: { key: 'model', value: 'old' }, hash: 'h' }],
      [{ seq: 2, aggregate: 'app', type: 'kv.set', v: 1, ts: 2, payload: { key: 'model', value: 'new' }, hash: 'h' }],
    ];
    const releases: Array<() => void> = [];
    let call = 0;
    const readAggregate = vi.fn(() => {
      const rows = batches[call++] ?? [];
      return new Promise<typeof rows>((resolve) => releases.push(() => resolve(rows)));
    });
    let notify: ((change: { kind: 'append'; aggregate: string; seq: number }) => void) | undefined;
    const client = {
      log: { readAggregate },
      subscribe(cb: typeof notify) {
        notify = cb;
        return () => undefined;
      },
    } as unknown as Client;
    const { result } = renderHook(() => useKv(client));
    await waitFor(() => expect(readAggregate).toHaveBeenCalledTimes(1));
    act(() => notify?.({ kind: 'append', aggregate: 'app', seq: 2 }));
    // no second read while the first is in flight
    expect(readAggregate).toHaveBeenCalledTimes(1);
    await act(async () => releases.shift()?.());
    await waitFor(() => expect(readAggregate).toHaveBeenCalledTimes(2));
    await act(async () => releases.shift()?.());
    await waitFor(() => expect(result.current).toEqual({ values: { model: 'new' }, throughSeq: 2 }));
  });

  it('every hook drops the previous client data when the client becomes undefined', async () => {
    const kvRow = { seq: 1, aggregate: 'app', type: 'kv.set', v: 1, ts: 1, payload: { key: 'model', value: 'x' }, hash: 'h' };
    const convRow = { seq: 2, aggregate: 'conv:c1', type: 'conversation.created', v: 1, ts: 2, payload: { conversationId: 'c1', title: 'A' }, hash: 'h' };
    const client = {
      log: {
        readAggregate: async (aggregate: string, after = 0) => [kvRow, convRow].filter((r) => r.aggregate === aggregate && r.seq > after),
        aggregates: async () => ['conv:c1'],
        meta: async () => ({ diverged: { seq: 1, at: 1 } }),
      },
      pendingCount: async () => 3,
      subscribe: () => () => undefined,
    } as unknown as Client;
    const { result, rerender } = renderHook(({ c }: { c: Client | undefined }) => ({ kv: useKv(c), list: useConversationList(c), pending: usePending(c) }), { initialProps: { c: client as Client | undefined } });
    await waitFor(() => {
      expect(result.current.kv.values).toEqual({ model: 'x' });
      expect(result.current.list).toHaveLength(1);
      expect(result.current.pending).toEqual({ pending: 3, diverged: true });
    });
    rerender({ c: undefined });
    expect(result.current.kv).toEqual({ values: {}, throughSeq: 0 });
    expect(result.current.list).toEqual([]);
    expect(result.current.pending).toEqual({ pending: 0, diverged: false });
  });
});
