// @vitest-environment node
import 'fake-indexeddb/auto';
import { describe, expect, it, vi } from 'vitest';
import { ConversationCreated, KvSet, MessageAppended, TurnStarted, aggregateFor, hashEvent, makeEvent } from '../src/index.js';
import { Broadcast, createClient, foldConversation, foldConversationList, Log, push, sweepInterrupted, withTurnLock } from '../src/client/index.js';
import { reduceKv } from '../src/client/fold.js';
import { createApp, createSqliteStore } from '../src/gateway/index.js';

const SECRET = 'test-secret-test-secret';

async function harness(name: string) {
  const store = await createSqliteStore({ file: ':memory:' });
  const app = createApp({ store, secret: SECRET, log: () => undefined });
  const fetchImpl = ((input: RequestInfo | URL, init?: RequestInit) => Promise.resolve(app.request(String(input).replace(/^http:\/\/gw/, ''), init))) as typeof fetch;
  const client = await createClient({ name, gatewayUrl: 'http://gw', secret: SECRET, ctx: 'test', fetch: fetchImpl });
  return { store, app, client };
}

describe('client ⇄ gateway', () => {
  it('updates cached metadata when another log context advances the ack', async () => {
    const first = await Log.open({ name: 'meta-cache', installId: 'install', broadcast: new Broadcast('meta-cache') });
    const second = await Log.open({ name: 'meta-cache', installId: 'install', broadcast: new Broadcast('meta-cache') });
    expect((await first.meta()).ackedSeq).toBe(0);
    await second.setAckedSeq(7);
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect((await first.meta()).ackedSeq).toBe(7);
    first.close();
    second.close();
    await Log.destroy('meta-cache');
  });

  it('append = strict IDB tx (pending), push = gateway ack (saved), verify digests match', async () => {
    const { client, store } = await harness('t1');
    const conv = aggregateFor.conversation('c1');
    const r = await client.append(
      [
        makeEvent(ConversationCreated, conv, { conversationId: 'c1', title: 'First' }, 1),
        makeEvent(MessageAppended, conv, { conversationId: 'c1', messageId: 'm1', role: 'user', text: 'hello' }, 2),
      ],
      { push: false },
    );
    expect(r).toEqual({ firstSeq: 1, lastSeq: 2 });
    expect(await client.pendingCount()).toBe(2);
    const p = await client.push();
    expect(p).toMatchObject({ pushed: 2, batches: 1, ackedSeq: 2 });
    expect(await client.pendingCount()).toBe(0);
    expect(await store.maxSeq(await client.origin())).toBe(2);
    // duplicate delivery is harmless
    await client.log.setMeta('ackedSeq', 0);
    (await client.log.meta()).ackedSeq = 0;
    expect(await client.push()).toMatchObject({ pushed: 2, ackedSeq: 2 });
    const v = await client.verify();
    expect(v).toMatchObject({ ok: true, mismatched: [], pending: 0 });
    const view = await foldConversation(client.log, 'c1');
    expect(view.title).toBe('First');
    expect(view.messages.map((m) => m.text)).toEqual(['hello']);
    expect(await foldConversationList(client.log)).toMatchObject([{ conversationId: 'c1', title: 'First' }]);
    client.close();
  });

  it('a wiped DB becomes a new origin; the old origin stays intact on the gateway', async () => {
    const { client, store } = await harness('t2');
    const conv = aggregateFor.conversation('c1');
    await client.append([makeEvent(ConversationCreated, conv, { conversationId: 'c1', title: 'A' }, 1)], { push: false });
    await client.push();
    const origin1 = await client.origin();
    client.close();
    const { Log } = await import('../src/client/index.js');
    await Log.destroy('t2');
    const { createClient: cc } = await import('../src/client/index.js');
    const app2 = createApp({ store, secret: SECRET, log: () => undefined });
    const fetch2 = ((i: RequestInfo | URL, init?: RequestInit) => Promise.resolve(app2.request(String(i).replace(/^http:\/\/gw/, ''), init))) as typeof fetch;
    const client2 = await cc({ name: 't2', gatewayUrl: 'http://gw', secret: SECRET, ctx: 'test', fetch: fetch2 });
    await client2.append([makeEvent(ConversationCreated, conv, { conversationId: 'c9', title: 'B' }, 1)], { push: false });
    const origin2 = await client2.origin();
    expect(origin2).not.toBe(origin1);
    await client2.push();
    expect(await store.maxSeq(origin1)).toBe(1);
    expect(await store.maxSeq(origin2)).toBe(1);
    client2.close();
  });

  it('sweepInterrupted closes an open turn (no lock held in node) and never a finished one', async () => {
    const { client } = await harness('t3');
    const conv = aggregateFor.conversation('c1');
    await client.append(
      [
        makeEvent(ConversationCreated, conv, { conversationId: 'c1', title: 'A' }, 1),
        makeEvent(MessageAppended, conv, { conversationId: 'c1', messageId: 'a1', role: 'assistant', turnId: 't1' }, 2),
        makeEvent(TurnStarted, conv, { conversationId: 'c1', turnId: 't1', userMessageId: 'u1', assistantMessageId: 'a1', model: { provider: 'ollama', model: 'x' } }, 3),
      ],
      { push: false },
    );
    const s = await sweepInterrupted(client.log, 'c1', 10);
    expect(s.closed).toEqual(['t1']);
    const view = await foldConversation(client.log, 'c1');
    expect(view.turns.t1?.status).toBe('interrupted');
    expect(view.messages.find((m) => m.messageId === 'a1')?.status).toBe('interrupted');
    expect(await sweepInterrupted(client.log, 'c1', 11)).toEqual({ closed: [], skippedHeld: [] });
    client.close();
  });

  it('a 200 without an integer ackedSeq is a decode error and never advances the cursor', async () => {
    const fetchImpl = (() => Promise.resolve(new Response('{}', { status: 200 }))) as typeof fetch;
    const client = await createClient({ name: 't4', gatewayUrl: 'http://gw', secret: SECRET, ctx: 'test', fetch: fetchImpl });
    await client.append([makeEvent(ConversationCreated, aggregateFor.conversation('c1'), { conversationId: 'c1', title: 'A' }, 1)], { push: false });
    const p = await client.push();
    expect(p.error).toMatchObject({ kind: 'decode' });
    expect(p.ackedSeq).toBe(0);
    expect(await client.pendingCount()).toBe(1);
    client.close();
  });

  it('append refuses a supplied hash that does not match the event', async () => {
    const { client } = await harness('t5');
    const e = makeEvent(ConversationCreated, aggregateFor.conversation('c1'), { conversationId: 'c1', title: 'A' }, 1);
    await expect(client.append([{ ...e, hash: '0'.repeat(64) }], { push: false })).rejects.toThrow(/hash mismatch/);
    expect(await client.log.maxSeq()).toBe(0);
    client.close();
  });

  it('append stores the payload it hashed even when the caller mutates it mid-batch', async () => {
    const { client } = await harness('t8');
    const first = makeEvent(KvSet, aggregateFor.app(), { key: 'a', value: { n: 1 } }, 1);
    const second = makeEvent(KvSet, aggregateFor.app(), { key: 'b', value: 2 }, 2);
    const digest = crypto.subtle.digest.bind(crypto.subtle);
    let calls = 0;
    const spy = vi.spyOn(crypto.subtle, 'digest').mockImplementation(async (alg, data) => {
      if (calls++ === 0) (first.payload as { value: { n: number } }).value.n = 99; // caller mutates while hashing runs
      return digest(alg, data);
    });
    try {
      await client.append([first, second], { push: false });
    } finally {
      spy.mockRestore();
    }
    const [stored] = await client.log.readAggregate(aggregateFor.app());
    expect(stored!.payload).toEqual({ key: 'a', value: { n: 1 } });
    expect(stored!.hash).toBe(await hashEvent(stored!));
    client.close();
  });

  it('push with an already-aborted signal sends nothing and leaves the cursor', async () => {
    const { client } = await harness('t9');
    await client.append([makeEvent(KvSet, aggregateFor.app(), { key: 'a', value: 1 }, 1)], { push: false });
    const f = vi.fn(() => Promise.resolve(new Response(JSON.stringify({ ackedSeq: 1 }), { status: 200 })));
    const ctrl = new AbortController();
    ctrl.abort();
    const source = { origin: () => client.origin(), ackedSeq: () => client.log.ackedSeq(), readAfter: (a: number, b: number) => client.log.readAfter(a, b), setAckedSeq: (s: number) => client.log.setAckedSeq(s) };
    const r = await push(source, { gatewayUrl: 'http://gw', secret: SECRET, ctx: 'test', fetch: f as unknown as typeof fetch, signal: ctrl.signal });
    expect(r).toMatchObject({ pushed: 0, ackedSeq: 0, error: { kind: 'aborted' } });
    expect(f).not.toHaveBeenCalled();
    expect(await client.pendingCount()).toBe(1);
    client.close();
  });

  it('a push in progress holds back its own log only, not another log in the same browser', async () => {
    const held = new Set<string>();
    vi.stubGlobal('navigator', {
      locks: {
        request: async (name: string, _opts: unknown, run: (lock: object | null) => Promise<unknown>) => {
          if (held.has(name)) return run(null);
          held.add(name);
          try {
            return await run({ name });
          } finally {
            held.delete(name);
          }
        },
      },
    });
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const source = (origin: string) => {
      let acked = 0;
      const row = { ...makeEvent(KvSet, aggregateFor.app(), { key: 'a', value: 1 }, 1), seq: 1, hash: 'h' };
      return { origin: async () => origin, ackedSeq: async () => acked, readAfter: async (after: number) => (after < 1 ? [row] : []), setAckedSeq: async (seq: number) => void (acked = seq) };
    };
    const send = (from: ReturnType<typeof source>, wait?: Promise<void>) =>
      push(from as never, { gatewayUrl: 'http://gw', secret: SECRET, ctx: 'test', fetch: (async () => (await wait, new Response(JSON.stringify({ ackedSeq: 1 }), { status: 200 }))) as typeof fetch });
    try {
      const one = source('one');
      const first = send(one, gate);
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(await send(source('two'))).toMatchObject({ pushed: 1, ackedSeq: 1 });
      expect(await send(one)).toMatchObject({ pushed: 0, ackedSeq: 0 });
      release();
      expect(await first).toMatchObject({ pushed: 1, ackedSeq: 1 });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('append is all-or-nothing when a later row cannot be stored', async () => {
    const { client } = await harness('t7');
    const ok = makeEvent(KvSet, aggregateFor.app(), { key: 'a', value: 1 }, 1);
    const bad = makeEvent(KvSet, aggregateFor.app(), { key: 'b', value: () => 1 }, 2);
    await expect(client.append([ok, bad], { push: false })).rejects.toThrow();
    expect(await client.log.maxSeq()).toBe(0);
    client.close();
  });

  it('folds skip a type@v outside the catalogue instead of reading it as v1', async () => {
    const { client } = await harness('t6');
    const conv = aggregateFor.conversation('c1');
    await client.append(
      [
        makeEvent(ConversationCreated, conv, { conversationId: 'c1', title: 'A' }, 1),
        makeEvent(MessageAppended, conv, { conversationId: 'c1', messageId: 'm1', role: 'user', text: 'kept' }, 2),
        { aggregate: conv, type: 'conversation.cleared', v: 2, ts: 3, payload: { conversationId: 'c1' } },
      ],
      { push: false },
    );
    const view = await foldConversation(client.log, 'c1');
    expect(view.messages.map((m) => m.text)).toEqual(['kept']);
    expect(view.anomalies).toEqual([{ seq: 3, reason: 'unknown conversation.cleared@2' }]);
    expect(view.throughSeq).toBe(3);
    client.close();
  });
  it('stores a kv key named __proto__ as an own setting', () => {
    const row = (seq: number, type: string, payload: unknown) => ({ seq, type, v: 1, aggregate: 'app:', ts: seq, payload }) as never;
    const view = reduceKv({ values: {}, throughSeq: 0 }, row(1, 'kv.set', { key: '__proto__', value: 'x' }));
    expect(Object.getOwnPropertyDescriptor(view.values, '__proto__')?.value).toBe('x');
    expect(Object.getPrototypeOf(view.values)).toBe(Object.prototype);
    expect(reduceKv(view, row(2, 'kv.deleted', { key: '__proto__' })).values).toEqual({});
  });

  it('without Web Locks, the sweep skips a turn held by withTurnLock in this context', async () => {
    vi.stubGlobal('navigator', { ...globalThis.navigator, locks: undefined });
    try {
      const { client } = await harness('t7');
      const conv = aggregateFor.conversation('c1');
      await client.append(
        [
          makeEvent(ConversationCreated, conv, { conversationId: 'c1', title: 'A' }, 1),
          makeEvent(MessageAppended, conv, { conversationId: 'c1', messageId: 'a1', role: 'assistant', turnId: 't1' }, 2),
          makeEvent(TurnStarted, conv, { conversationId: 'c1', turnId: 't1', userMessageId: 'u1', assistantMessageId: 'a1', model: { provider: 'ollama', model: 'x' } }, 3),
        ],
        { push: false },
      );
      let release!: () => void;
      const running = withTurnLock('t1', () => new Promise<void>((r) => (release = r)));
      expect(await sweepInterrupted(client.log, 'c1', 10)).toEqual({ closed: [], skippedHeld: ['t1'] });
      release();
      await running;
      expect((await sweepInterrupted(client.log, 'c1', 11)).closed).toEqual(['t1']);
      client.close();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
