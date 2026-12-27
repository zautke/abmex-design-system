import type { SearchClient, SearchDegraded, SearchHit, SearchRequest, SearchResponse } from './types.js';

export interface HttpSearchClientOptions {
  /** The search endpoint; absolute or relative. */
  url: string;
  /** GET sends `q`, `mode`, `limit`, `offset` and each filter as a query parameter; POST sends the request as JSON. @default 'GET' */
  method?: 'GET' | 'POST';
  headers?: Record<string, string> | (() => Record<string, string>);
  /** @default globalThis.fetch */
  fetch?: typeof fetch;
}

/** The server's own message from an error body (`{ error }` or `{ message }`), else the status. */
async function failure(response: Response): Promise<Error> {
  let message = `HTTP ${response.status}`;
  try {
    const body: unknown = await response.json();
    if (body && typeof body === 'object') {
      const text = (body as { error?: unknown }).error ?? (body as { message?: unknown }).message;
      if (typeof text === 'string' && text) message = text;
    }
  } catch {
    // not JSON: the status is the message
  }
  return new Error(message);
}

/** A SearchClient over an HTTP endpoint that answers with a SearchResponse. */
export function httpSearchClient<F = Record<string, unknown>, M = unknown>(options: HttpSearchClientOptions): SearchClient<F, M> {
  const { url, method = 'GET' } = options;
  return {
    async search(request: SearchRequest<F>, { signal } = {}) {
      const call = options.fetch ?? globalThis.fetch;
      const headers = typeof options.headers === 'function' ? options.headers() : (options.headers ?? {});
      const init: RequestInit = signal ? { signal } : {};
      let response: Response;
      if (method === 'POST') {
        response = await call(url, { ...init, method, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(request) });
      } else {
        const params = new URLSearchParams({ q: request.query, mode: request.mode });
        if (request.limit != null) params.set('limit', String(request.limit));
        if (request.offset != null) params.set('offset', String(request.offset));
        for (const [key, value] of Object.entries(request.filters ?? {})) {
          if (value != null) params.set(key, String(value));
        }
        response = await call(`${url}${url.includes('?') ? '&' : '?'}${params}`, { ...init, method, headers });
      }
      if (!response.ok) throw await failure(response);
      return (await response.json()) as SearchResponse<M>;
    },
  };
}

/**
 * One client over several, each settled on its own: a source that fails leaves the others' hits
 * and is recorded in `sources[name].error`. Hits keep each source's order, sources in the order
 * given, and each hit is tagged with its `source` and its id is prefixed `<source>:` so ids stay unique
 * (keep what navigation needs in `meta`). `hasMore` is true when any source has more; a source that does
 * not say is taken to have more when it filled the request. `total` is left out unless every answer has one. Fails only when every source fails.
 */
export function mergeClients<F = Record<string, unknown>, M = unknown>(clients: Record<string, SearchClient<F, M>>): SearchClient<F, M> {
  const names = Object.keys(clients);
  return {
    async search(request, options) {
      const settled = await Promise.allSettled(names.map((name) => clients[name]!.search(request, options)));
      options?.signal?.throwIfAborted();
      const hits: SearchHit<M>[] = [];
      const sources: Record<string, { error?: string; degraded?: SearchDegraded }> = {};
      let first: SearchResponse<M> | undefined;
      let tookMs = 0;
      settled.forEach((result, index) => {
        const name = names[index]!;
        if (result.status === 'rejected') {
          sources[name] = { error: result.reason instanceof Error ? result.reason.message : String(result.reason) };
          return;
        }
        first ??= result.value;
        tookMs = Math.max(tookMs, result.value.tookMs);
        sources[name] = result.value.degraded ? { degraded: result.value.degraded } : {};
        for (const hit of result.value.hits) hits.push({ ...hit, id: `${name}:${hit.id}`, source: name });
      });
      if (!first) throw settled[0]?.status === 'rejected' && settled[0].reason instanceof Error ? settled[0].reason : new Error('search failed');
      const degraded = names.map((name) => sources[name]?.degraded).find(Boolean);
      const answers = settled.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
      const more = answers.map((answer) => answer.hasMore ?? (request.limit === undefined ? undefined : answer.hits.length >= request.limit));
      const hasMore = more.includes(true) || (more.includes(undefined) ? undefined : false);
      const total = answers.every((answer) => answer.total !== undefined) ? answers.reduce((sum, answer) => sum + answer.total!, 0) : undefined;
      return {
        hits, requestedMode: request.mode, mode: first.mode, tookMs, sources,
        ...(degraded ? { degraded } : {}), ...(hasMore === undefined ? {} : { hasMore }), ...(total === undefined ? {} : { total }),
      };
    },
  };
}
