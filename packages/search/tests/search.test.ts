import { describe, expect, it, vi } from 'vitest';
import {
  createSearchEngine, formatScore, httpSearchClient, mergeClients, parseSearchMode, rrf, rrfMax,
  type ArmResult, type SearchClient, type SearchHit, type SearchResponse,
} from '../src';

const hit = (id: string, score: number, extra: Partial<SearchHit> = {}): SearchHit => ({
  id, title: id, snippet: { text: id }, score, scoreKind: 'ts_rank', scoreMax: null, ...extra,
});
const arm = (hits: SearchHit[]) => vi.fn(async (): Promise<ArmResult> => ({ hits }));

describe('parseSearchMode', () => {
  it('accepts the three modes and falls back otherwise', () => {
    expect(parseSearchMode('semantic')).toBe('semantic');
    expect(parseSearchMode('graph')).toBe('hybrid');
    expect(parseSearchMode(null, 'fulltext')).toBe('fulltext');
  });
});

describe('formatScore', () => {
  it('shows rrf as a share of the best possible score', () => {
    expect(formatScore({ score: 1 / 61, scoreKind: 'rrf', scoreMax: 2 / 61 }).text).toBe('50%');
    expect(formatScore({ score: 2 / 61, scoreKind: 'rrf', scoreMax: 2 / 61 }).text).toBe('100%');
    expect(formatScore({ score: 1 / 61, scoreKind: 'rrf', scoreMax: 2 / 61 }).explanation).toMatch(/rank fusion/i);
  });
  it('shows cosine similarity with two decimals', () => {
    expect(formatScore({ score: 0.7308, scoreKind: 'cosine', scoreMax: 1 })).toEqual({ text: '0.73', explanation: 'Cosine similarity 0.731' });
  });
  it('shows an unbounded keyword rank with two significant digits', () => {
    expect(formatScore({ score: 0.12345, scoreKind: 'ts_rank', scoreMax: null }).text).toBe('0.12');
    expect(formatScore({ score: 0.5, scoreKind: 'local', scoreMax: 1 }).explanation).toMatch(/local/i);
  });
});

describe('rrf', () => {
  const merge = (kw?: string, sem?: string) => `${kw ?? '-'}|${sem ?? '-'}`;
  const list = (...entries: [string, number][]) => entries.map(([key, score]) => ({ key, score, item: key }));

  it('sums 1/(k + rank) over both lists; a missing list gives no credit', () => {
    const out = rrf({ keyword: list(['a', 9], ['b', 5]), semantic: list(['b', 0.9], ['c', 0.4]) }, { merge });
    expect(out.map((entry) => entry.key)).toEqual(['b', 'a', 'c']);
    expect(out[0]).toMatchObject({ score: 1 / 62 + 1 / 61, ranks: { keyword: 2, semantic: 1 }, item: 'b|b' });
    expect(out[1]).toMatchObject({ score: 1 / 61, ranks: { keyword: 1, semantic: null }, item: 'a|-' });
    expect(out[2]).toMatchObject({ score: 1 / 62, ranks: { keyword: null, semantic: 2 }, item: '-|c' });
  });
  it('ties share a rank and the next rank skips, as SQL RANK()', () => {
    const out = rrf({ keyword: list(['a', 1], ['b', 1], ['c', 0.5]), semantic: [] }, { merge });
    expect(out.map((entry) => [entry.key, entry.ranks.keyword])).toEqual([['a', 1], ['b', 1], ['c', 3]]);
  });
  it('ranks by score whatever order the list came in, and orders equal scores by key', () => {
    const out = rrf({ keyword: list(['z', 1], ['y', 2]), semantic: list(['z', 2], ['y', 1]) }, { merge });
    expect(out.map((entry) => entry.key)).toEqual(['y', 'z']);
    expect(out[0]!.score).toBe(out[1]!.score);
  });
  it('takes k, and first in both lists is rrfMax', () => {
    const out = rrf({ keyword: list(['a', 1]), semantic: list(['a', 1]) }, { k: 10, merge });
    expect(out[0]!.score).toBe(rrfMax(10));
    expect(rrfMax()).toBe(2 / 61);
  });
});

describe('createSearchEngine', () => {
  it('dispatches on the mode and reports requested and served mode', async () => {
    const fulltext = arm([hit('f', 1)]);
    const semantic = arm([hit('s', 0.9)]);
    const hybrid = arm([hit('h', 0.03)]);
    const engine = createSearchEngine({ fulltext, semantic, hybrid });
    for (const mode of ['fulltext', 'semantic', 'hybrid'] as const) {
      const out = await engine.search({ query: 'q', mode });
      expect(out).toMatchObject({ requestedMode: mode, mode });
      expect(out.hits[0]!.id).toBe(mode[0]);
      expect(out.tookMs).toBeGreaterThanOrEqual(0);
      expect(out.degraded).toBeUndefined();
    }
  });
  it('without a hybrid arm, fuses the two lists with rrf and pages the fused list', async () => {
    const fulltext = arm([hit('a', 9, { snippet: { text: 'a', marked: '<mark>a</mark>' } }), hit('b', 5)]);
    const semantic = arm([hit('b', 0.9, { scoreKind: 'cosine' }), hit('c', 0.4, { scoreKind: 'cosine' })]);
    const engine = createSearchEngine({ fulltext, semantic });
    const out = await engine.search({ query: 'q', mode: 'hybrid', limit: 2 });
    expect(out.hits.map((entry) => entry.id)).toEqual(['b', 'a']);
    expect(out.hits[0]).toMatchObject({ scoreKind: 'rrf', scoreMax: 2 / 61, ranks: { keyword: 2, semantic: 1 } });
    expect(out).toMatchObject({ total: 3, hasMore: true, mode: 'hybrid' });
    expect(fulltext).toHaveBeenCalledWith(expect.objectContaining({ mode: 'fulltext', limit: 50, offset: 0 }), undefined);
    const page2 = await engine.search({ query: 'q', mode: 'hybrid', limit: 2, offset: 2 });
    expect(page2.hits.map((entry) => entry.id)).toEqual(['c']);
    expect(page2.hasMore).toBe(false);
    // An arm with more than the pool: no total is claimed, more is reported, and a deep page still asks for enough.
    const deep = vi.fn(async (request: { limit?: number }) => ({ hits: Array.from({ length: request.limit! }, (_, i) => hit(`d${i}`, 9)), hasMore: true }));
    const capped = await createSearchEngine({ fulltext: deep, semantic }).search({ query: 'q', mode: 'hybrid', limit: 20, offset: 480 });
    expect(capped.hasMore).toBe(true);
    expect(capped.total).toBeUndefined();
    expect(deep).toHaveBeenCalledWith(expect.objectContaining({ limit: 1000 }), undefined);
  });
  it('an arm whose total is above its hits is truncated, with or without hasMore', async () => {
    const fulltext = async () => ({ hits: [hit('a', 9)], total: 1000 });
    const semantic = arm([hit('b', 0.9, { scoreKind: 'cosine' })]);
    const out = await createSearchEngine({ fulltext, semantic }).search({ query: 'q', mode: 'hybrid' });
    expect(out.hasMore).toBe(true);
    expect(out.total).toBeUndefined();
    const swapped = await createSearchEngine({ fulltext: arm([hit('b', 1)]), semantic: fulltext }).search({ query: 'q', mode: 'hybrid' });
    expect(swapped.hasMore).toBe(true);
    expect(swapped.total).toBeUndefined();
    // Past what the arms returned there is nothing to serve, so a reader must stop.
    expect(await createSearchEngine({ fulltext, semantic }).search({ query: 'q', mode: 'hybrid', offset: 100 })).toMatchObject({ hits: [], hasMore: false });
    const fellBack = async () => ({ hits: [], degraded: { reason: 'error' as const, warning: 'down' } });
    expect(await createSearchEngine({ fulltext, semantic: fellBack }).search({ query: 'q', mode: 'hybrid' })).toMatchObject({ mode: 'fulltext', total: 1000, hasMore: true });
  });
  it('negative: a semantic arm that already fell back is not fused; its notice is kept', async () => {
    const inner = createSearchEngine({ fulltext: arm([hit('f', 1)]), semantic: async () => { throw new Error('embedder unreachable'); } });
    const engine = createSearchEngine({ fulltext: arm([hit('f', 1)]), semantic: (request) => inner.search(request) });
    const out = await engine.search({ query: 'q', mode: 'hybrid' });
    expect(out).toMatchObject({ requestedMode: 'hybrid', mode: 'fulltext' });
    expect(out.degraded!.warning).toContain('embedder unreachable');
    expect(out.hits[0]!.scoreKind).not.toBe('rrf');
    const paged = createSearchEngine({ fulltext: arm([hit('a', 3), hit('b', 2), hit('c', 1)]), semantic: (request) => inner.search(request) });
    expect(await paged.search({ query: 'q', mode: 'hybrid', limit: 2 })).toMatchObject({ hits: [{ id: 'a' }, { id: 'b' }], hasMore: true });
    expect(await paged.search({ query: 'q', mode: 'hybrid', limit: 2, offset: 2 })).toMatchObject({ hits: [{ id: 'c' }], hasMore: false });
  });

  it('negative: a failing semantic arm is served as full-text with the notice', async () => {
    const fulltext = arm([hit('f', 1)]);
    const semantic = vi.fn(async () => { throw new Error('embedder unreachable'); });
    const engine = createSearchEngine({ fulltext, semantic });
    for (const mode of ['semantic', 'hybrid'] as const) {
      const out = await engine.search({ query: 'q', mode });
      expect(out).toMatchObject({ requestedMode: mode, mode: 'fulltext', degraded: { reason: 'error' } });
      expect(out.degraded!.warning).toContain('embedder unreachable');
      expect(out.hits[0]!.id).toBe('f');
    }
  });
  it('negative: degradeOn returning null lets the error through; its notice is used otherwise', async () => {
    const semantic = vi.fn(async () => { throw new Error('down'); });
    const engine = createSearchEngine({
      fulltext: arm([hit('f', 1)]), semantic, hybrid: semantic,
      degradeOn: (mode) => (mode === 'hybrid' ? { reason: 'embedder_unavailable', warning: 'Keyword results only' } : null),
    });
    await expect(engine.search({ query: 'q', mode: 'semantic' })).rejects.toThrow('down');
    expect((await engine.search({ query: 'q', mode: 'hybrid' })).degraded).toEqual({ reason: 'embedder_unavailable', warning: 'Keyword results only' });
  });
  it('negative: with no semantic arm, semantic and hybrid degrade; a failing full-text request fails', async () => {
    const engine = createSearchEngine({ fulltext: arm([hit('f', 1)]) });
    expect((await engine.search({ query: 'q', mode: 'semantic' })).mode).toBe('fulltext');
    expect((await engine.search({ query: 'q', mode: 'hybrid' })).mode).toBe('fulltext');
    const broken = createSearchEngine({ fulltext: async () => { throw new Error('db down'); } });
    await expect(broken.search({ query: 'q', mode: 'fulltext' })).rejects.toThrow('db down');
  });
  it('negative: an aborted request is not degraded', async () => {
    const controller = new AbortController();
    const fulltext = arm([hit('f', 1)]);
    const engine = createSearchEngine({ fulltext, semantic: async () => { controller.abort(); throw new Error('aborted'); } });
    await expect(engine.search({ query: 'q', mode: 'semantic' }, { signal: controller.signal })).rejects.toThrow('aborted');
    expect(fulltext).not.toHaveBeenCalled();
  });
  it('reports each step to onStep', async () => {
    const onStep = vi.fn();
    const engine = createSearchEngine({ fulltext: arm([hit('f', 1)]), semantic: async () => { throw new Error('down'); }, onStep });
    await engine.search({ query: 'q', mode: 'semantic' });
    expect(onStep.mock.calls.map(([step, status]) => `${step}:${status}`)).toEqual(['semantic:start', 'semantic:error', 'fulltext:start', 'fulltext:ok']);
    expect(onStep.mock.calls[3]![3]).toEqual({ hits: 1 });
  });
});

describe('httpSearchClient', () => {
  const body: SearchResponse = { hits: [], requestedMode: 'hybrid', mode: 'hybrid', tookMs: 1 };
  const ok = () => vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => new Response(JSON.stringify(body), { status: 200 }));

  it('GET sends q, mode, limit, offset and filters as query parameters', async () => {
    const fetch = ok();
    const out = await httpSearchClient({ url: '/api/search', fetch }).search({ query: 'a b', mode: 'hybrid', limit: 20, filters: { space: 3, skip: undefined } });
    expect(out).toEqual(body);
    expect(fetch.mock.calls[0]![0]).toBe('/api/search?q=a+b&mode=hybrid&limit=20&space=3');
  });
  it('POST sends the request as JSON and passes the signal', async () => {
    const fetch = ok();
    const controller = new AbortController();
    await httpSearchClient({ url: '/s', method: 'POST', fetch, headers: () => ({ 'X-A': '1' }) }).search({ query: 'q', mode: 'fulltext' }, { signal: controller.signal });
    const init = fetch.mock.calls[0]![1] as RequestInit;
    expect(init).toMatchObject({ method: 'POST', body: JSON.stringify({ query: 'q', mode: 'fulltext' }), signal: controller.signal });
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json', 'X-A': '1' });
  });
  it("negative: a failed response throws the server's message, else the status", async () => {
    const withError = vi.fn(async () => new Response(JSON.stringify({ error: 'query too long' }), { status: 400 }));
    await expect(httpSearchClient({ url: '/s', fetch: withError }).search({ query: 'q', mode: 'hybrid' })).rejects.toThrow('query too long');
    const plain = vi.fn(async () => new Response('nope', { status: 503 }));
    await expect(httpSearchClient({ url: '/s', fetch: plain }).search({ query: 'q', mode: 'hybrid' })).rejects.toThrow('HTTP 503');
  });
});

describe('mergeClients', () => {
  const client = (response: Partial<SearchResponse>): SearchClient => ({
    search: async (request) => ({ hits: [], requestedMode: request.mode, mode: request.mode, tookMs: 1, ...response }),
  });
  const failing: SearchClient = { search: async () => { throw new Error('HTTP 500'); } };

  it('concatenates hits in source order, tagged and with unique ids', async () => {
    const merged = mergeClients({ export: client({ hits: [hit('1', 1)], tookMs: 7 }), chat: client({ hits: [hit('1', 0.2, { scoreKind: 'local' })] }) });
    const out = await merged.search({ query: 'q', mode: 'hybrid' });
    expect(out.hits.map((entry) => [entry.id, entry.source, entry.scoreKind])).toEqual([['export:1', 'export', 'ts_rank'], ['chat:1', 'chat', 'local']]);
    expect(out).toMatchObject({ tookMs: 7, sources: { export: {}, chat: {} } });
  });
  it('negative: one source failing leaves the others and records the error', async () => {
    const out = await mergeClients({ export: failing, chat: client({ hits: [hit('c', 1)] }) }).search({ query: 'q', mode: 'hybrid' });
    expect(out.hits.map((entry) => entry.id)).toEqual(['chat:c']);
    expect(out.sources).toEqual({ export: { error: 'HTTP 500' }, chat: {} });
  });
  it("carries a source's degraded notice to the response", async () => {
    const degraded = { reason: 'no_active_space', warning: 'Keyword results only' };
    const out = await mergeClients({ export: client({ mode: 'fulltext', degraded }), chat: client({}) }).search({ query: 'q', mode: 'hybrid' });
    expect(out).toMatchObject({ requestedMode: 'hybrid', mode: 'fulltext', degraded, sources: { export: { degraded } } });
  });
  it('negative: fails when every source fails', async () => {
    // total and hasMore pass through; a source that does not say leaves them out.
    const some = client({ hits: [hit('a', 1)], total: 50, hasMore: true });
    const all = client({ hits: [hit('b', 1)], total: 1, hasMore: false });
    const silent = client({ hits: [hit('c', 1)] });
    const ask = (clients: Parameters<typeof mergeClients>[0]) => mergeClients(clients).search({ query: 'q', mode: 'hybrid' });
    expect(await ask({ some, all })).toMatchObject({ total: 51, hasMore: true });
    expect(await ask({ all })).toMatchObject({ total: 1, hasMore: false });
    expect((await ask({ some, silent })).hasMore).toBe(true);
    expect(await ask({ all, silent })).not.toHaveProperty('hasMore');
    expect(await ask({ some, silent })).not.toHaveProperty('total');
    // Two sources that together exceed the limit, neither of which filled it: nothing is left.
    const two = client({ hits: [hit('a', 1), hit('b', 1)] });
    expect((await mergeClients({ x: two, y: two }).search({ query: 'q', mode: 'hybrid', limit: 3 })).hasMore).toBe(false);
    expect((await mergeClients({ x: two, y: two }).search({ query: 'q', mode: 'hybrid', limit: 2 })).hasMore).toBe(true);
    await expect(mergeClients({ a: failing, b: failing }).search({ query: 'q', mode: 'hybrid' })).rejects.toThrow('HTTP 500');
  });
});
