// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { createApp, createSqliteStore, DivergedError, startForwarder } from '../src/gateway/index.js';
import { canonical, sha256Hex } from '../src/hash.js';

async function wire(seq: number, aggregate: string, type: string, payload: unknown, ts = 1000 + seq, version = 1) {
  const e = { seq, aggregate, type, v: version, ts, payload };
  return { ...e, hash: await sha256Hex(canonical({ aggregate, type, v: version, ts, payload })) };
}

describe('sqlite store', () => {
  it('append is one tx, idempotent by (origin, seq), ack = batch max, diverged on a different hash', async () => {
    const store = await createSqliteStore({ file: ':memory:' });
    const a = await wire(1, 'conv:1', 'conversation.created', { conversationId: '1', title: 'x' });
    const b = await wire(2, 'conv:1', 'message.appended', { conversationId: '1', messageId: 'm1', role: 'user', text: 'hi' });
    expect(await store.append('o1', [a, b])).toEqual({ ackedSeq: 2, inserted: 2, duplicates: 0 });
    expect(await store.append('o1', [a, b])).toEqual({ ackedSeq: 2, inserted: 0, duplicates: 2 });
    const b2 = await wire(2, 'conv:1', 'message.appended', { conversationId: '1', messageId: 'm1', role: 'user', text: 'CHANGED' });
    await expect(store.append('o1', [b2])).rejects.toBeInstanceOf(DivergedError);
    expect(await store.maxSeq('o1')).toBe(2);
    expect(await store.readAfter('o1', 1, 10)).toHaveLength(1);
    const d = await store.digest('o1', 2);
    expect(d).toEqual([{ aggregate: 'conv:1', count: 2, maxSeq: 2, sha256: await sha256Hex(a.hash + b.hash) }]);
    expect((await store.health()).durability).toMatchObject({ journal_mode: 'memory', synchronous: 2 });
    await store.setCursor('upstream', 'o1', 2);
    expect(await store.getCursor('upstream', 'o1')).toBe(2);
    await store.close();
  });
});

describe('gateway app', () => {
  it('answers a scoped CORS preflight without bearer auth', async () => {
    const store = await createSqliteStore({ file: ':memory:' });
    const app = createApp({ store, secret: 's3cret-s3cret-s3cret', corsOrigin: 'https://panel.example', log: () => undefined });
    const response = await app.request('/v1/events', {
      method: 'OPTIONS',
      headers: {
        origin: 'https://panel.example',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'authorization, x-abmex-ctx',
      },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe('https://panel.example');
    expect(response.headers.get('access-control-allow-methods')).toContain('POST');
    expect(response.headers.get('access-control-allow-headers')).toContain('authorization');
    await store.close();
  });

  it('authenticates, validates hashes, acks the batch max, 409s on divergence, serves digest + health', async () => {
    const store = await createSqliteStore({ file: ':memory:' });
    const app = createApp({ store, secret: 's3cret-s3cret-s3cret', log: () => undefined });
    const a = await wire(1, 'app', 'kv.set', { key: 'k', value: 1 });
    const post = (body: unknown, auth = 'Bearer s3cret-s3cret-s3cret') =>
      app.request('/v1/events', { method: 'POST', headers: { 'content-type': 'application/json', authorization: auth, 'x-abmex-ctx': 'test' }, body: JSON.stringify(body) });
    expect((await post({ origin: 'o', events: [a] }, 'Bearer wrong')).status).toBe(401);
    const ok = await post({ origin: 'o', events: [a] });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ origin: 'o', ackedSeq: 1, inserted: 1 });
    expect((await post({ origin: 'o', events: [{ ...a, hash: 'f'.repeat(64) }] })).status).toBe(400);
    const changed = await wire(1, 'app', 'kv.set', { key: 'k', value: 2 });
    const div = await post({ origin: 'o', events: [changed] });
    expect(div.status).toBe(409);
    expect(await div.json()).toMatchObject({ error: 'diverged', seq: 1 });
    const digest = await app.request('/v1/digest?origin=o&upTo=1', { headers: { authorization: 'Bearer s3cret-s3cret-s3cret' } });
    expect((await digest.json()).digests).toEqual([{ aggregate: 'app', count: 1, maxSeq: 1, sha256: await sha256Hex(a.hash) }]);
    const health = await (await app.request('/v1/health', { headers: { authorization: 'Bearer s3cret-s3cret-s3cret' } })).json();
    expect(health).toMatchObject({ status: 'ok', store: 'sqlite', diverged: ['o'], logBytes: { band: 'ok' } });
    await store.close();
  });

  it('refuses a hash-valid row whose envelope is malformed, and still accepts an unknown type@v', async () => {
    const store = await createSqliteStore({ file: ':memory:' });
    const app = createApp({ store, secret: 's3cret-s3cret-s3cret', log: () => undefined });
    const post = (events: unknown[]) =>
      app.request('/v1/events', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer s3cret-s3cret-s3cret' }, body: JSON.stringify({ origin: 'o', events }) });
    const payload = { key: 'k', value: 1 };
    for (const bad of [await wire(-1, 'app', 'kv.set', payload), await wire(0, 'app', 'kv.set', payload), await wire(1.5, 'app', 'kv.set', payload), await wire(1, 'app', 'kv.set', payload, -5), await wire(1, 'app', 'kv.set', payload, 1.5), await wire(1, 'app', 'kv.set', payload, 1, 0), await wire(1, 'app', 'kv.set', payload, 1, 1.5)]) {
      expect((await post([bad])).status).toBe(400);
    }
    expect(await store.maxSeq('o')).toBe(0);
    const future = await wire(1, 'app', 'kv.set', { anything: true }, 1, 2);
    expect((await post([future])).status).toBe(200);
    await store.close();
  });
});

describe('upstream forwarder', () => {
  it('sends byte-bounded batches, one oversized row at a time', async () => {
    const local = await createSqliteStore({ file: ':memory:' });
    const upstream = await createSqliteStore({ file: ':memory:' });
    const app = createApp({ store: upstream, secret: 'up-secret-up-secret', log: () => undefined });
    const big = 'x'.repeat(600_000);
    await local.append('o', [await wire(1, 'app', 'kv.set', { key: 'a', value: big }), await wire(2, 'app', 'kv.set', { key: 'b', value: big }), await wire(3, 'app', 'kv.set', { key: 'c', value: 1 })]);
    const sizes: number[] = [];
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      sizes.push((JSON.parse(String(init?.body)) as { events: unknown[] }).events.length);
      return app.request(String(input).replace(/^http:\/\/up/, ''), init);
    }) as typeof fetch;
    const fwd = startForwarder({ store: local, upstreamUrl: 'http://up', upstreamSecret: 'up-secret-up-secret', intervalMs: 3_600_000, fetch: fetchImpl, log: () => undefined });
    try {
      await vi.waitFor(async () => expect(await local.getCursor('upstream', 'o')).toBe(3));
    } finally {
      fwd.stop();
    }
    expect(await upstream.maxSeq('o')).toBe(3);
    expect(sizes).toEqual([1, 2]);
    await local.close();
    await upstream.close();
  });
});

