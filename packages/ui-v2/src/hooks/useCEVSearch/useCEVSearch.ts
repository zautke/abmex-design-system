// useCEVSearch: the state of a search-as-you-type field over any backend. It owns the input
// value, the debounced trimmed query and one request at a time against a client the caller
// injects; it knows nothing about HTTP, SQL or a cache library. From claude-export-viewer
// (the `CEV` prefix names the donor, owner ruling 2026-12-21) and chatgpt-index.
//
// The client's shape is declared here structurally, so this package depends on no search
// package: `@abmex/search`'s SearchClient is assignable to it.
import { useEffect, useEffectEvent, useState } from 'react';

/** How a query is matched: keywords, meaning, or both fused by reciprocal rank. */
export type CEVSearchMode = 'fulltext' | 'semantic' | 'hybrid';

export interface CEVSearchRequest<F = Record<string, unknown>> {
  query: string;
  mode: CEVSearchMode;
  limit?: number;
  offset?: number;
  /** Defined by the application; passed through to the client. */
  filters?: F;
}

export interface CEVSearchNotice {
  reason: string;
  /** The sentence shown to the user. */
  warning: string;
}

export interface CEVSearchHit<M = unknown> {
  /** Stable key of the hit within one response. */
  id: string;
  title: string;
  /** The title with matches between `<mark>` and `</mark>`: delimiters, never parsed as HTML. */
  titleMarked?: string;
  /** `text` is plain; `marked` has matches between `<mark>` and `</mark>`. */
  snippet: { text: string; marked?: string };
  score: number;
  /** What `score` measures, for example `rrf`, `cosine`, `ts_rank` or `local`. */
  scoreKind: string;
  /** The largest value this kind of score can take, or null when unbounded. */
  scoreMax: number | null;
  ranks?: { keyword: number | null; semantic: number | null };
  source?: string;
  /** The application's own payload. */
  meta?: M;
}

/** `H` is the client's own hit type, so a hit reaches the caller's callbacks as the client typed it. */
export interface CEVSearchResponse<H extends CEVSearchHit = CEVSearchHit> {
  hits: H[];
  requestedMode: CEVSearchMode;
  /** The mode that was served; differs from `requestedMode` when `degraded` is set. */
  mode: CEVSearchMode;
  degraded?: CEVSearchNotice;
  total?: number;
  hasMore?: boolean;
  tookMs: number;
  sources?: Record<string, { error?: string; degraded?: CEVSearchNotice }>;
  stats?: Record<string, number>;
}

/** The one thing the hook needs from a backend. */
export interface CEVSearchClient<F = Record<string, unknown>, H extends CEVSearchHit = CEVSearchHit> {
  search(request: CEVSearchRequest<F>, options?: { signal?: AbortSignal }): Promise<CEVSearchResponse<H>>;
}

/**
 * - `idle`: nothing typed, or the hook is disabled;
 * - `pending`: typed, the debounce has not elapsed;
 * - `loading`: the request for the current query is in flight;
 * - `error`: it failed;
 * - `done`: it answered.
 */
export type CEVSearchState = 'idle' | 'pending' | 'loading' | 'error' | 'done';

export interface UseCEVSearchOptions<F = Record<string, unknown>, H extends CEVSearchHit = CEVSearchHit> {
  /** Where the query goes; read when a request starts, so its identity may change between renders. Without it the hook only manages the input and the debounced query. */
  client?: CEVSearchClient<F, H> | undefined;
  mode: CEVSearchMode;
  /** @default 20 */
  limit?: number | undefined;
  filters?: F | undefined;
  /** Milliseconds the trimmed input must stay unchanged before it becomes the query. @default 200 */
  debounce?: number | undefined;
  /** False stops requests and reports `idle`, for example while a dialog is closed. @default true */
  enabled?: boolean | undefined;
  /** The input value (controlled). */
  inputValue?: string | undefined;
  /** The input value at first render (uncontrolled). @default '' */
  defaultInputValue?: string | undefined;
  onInputChange?: ((value: string) => void) | undefined;
  /** Fires with the debounced trimmed query whenever it changes. */
  onQueryChange?: ((query: string) => void) | undefined;
  /** Fires after each request that was not superseded, with its response or its error. */
  onSettled?: ((result: { request: CEVSearchRequest<F>; response?: CEVSearchResponse<H>; error?: unknown }) => void) | undefined;
}

export interface UseCEVSearchResult<H extends CEVSearchHit = CEVSearchHit> {
  inputValue: string;
  setInputValue: (value: string) => void;
  /** The debounced, trimmed input: what was last sent. */
  query: string;
  state: CEVSearchState;
  /** The response for the current query, or the previous query's while the next one loads (`isStale`). Never set in `idle` or `error`. */
  data: CEVSearchResponse<H> | undefined;
  /** True while `data` belongs to an earlier query or mode. */
  isStale: boolean;
  error: unknown;
  /** Send the current query again. */
  retry: () => void;
}

interface Settled<H extends CEVSearchHit> {
  key: string;
  response?: CEVSearchResponse<H>;
  error?: unknown;
}

export function useCEVSearch<F = Record<string, unknown>, H extends CEVSearchHit = CEVSearchHit>(options: UseCEVSearchOptions<F, H>): UseCEVSearchResult<H> {
  const { client, mode, limit = 20, filters, debounce = 200, enabled = true, inputValue, defaultInputValue = '', onInputChange } = options;
  const [own, setOwn] = useState(defaultInputValue);
  const input = inputValue ?? own;
  const typed = input.trim();
  const [query, setQuery] = useState(typed);
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<H> | null>(null);

  const emitQuery = useEffectEvent((value: string) => options.onQueryChange?.(value));
  const emitSettled = useEffectEvent((result: { request: CEVSearchRequest<F>; response?: CEVSearchResponse<H>; error?: unknown }) => options.onSettled?.(result));
  const currentFilters = useEffectEvent(() => filters);
  // Read at request time, so a client created inline on every render does not start a request per render.
  const currentClient = useEffectEvent(() => client);

  useEffect(() => {
    if (typed === query) return;
    const timer = setTimeout(() => {
      setQuery(typed);
      emitQuery(typed);
    }, debounce);
    return () => clearTimeout(timer);
  }, [typed, query, debounce]);

  const filtersKey = filters === undefined ? '' : JSON.stringify(filters);
  const active = enabled && client !== undefined && query !== '';
  const key = active ? JSON.stringify([query, mode, limit, filtersKey, attempt]) : '';

  useEffect(() => {
    const target = currentClient();
    if (!active || !target) {
      // Forget the last answer when requests stop (disabled, or the field cleared): the next request
      // for the same query, for example after a dialog reopens, must report loading, not the old answer.
      setSettled(null);
      return;
    }
    const controller = new AbortController();
    const request: CEVSearchRequest<F> = { query, mode, limit };
    const current = currentFilters();
    if (current !== undefined) request.filters = current;
    target.search(request, { signal: controller.signal }).then(
      (response) => {
        if (controller.signal.aborted) return;
        setSettled({ key, response });
        emitSettled({ request, response });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({ key, error });
        emitSettled({ request, error });
      },
    );
    return () => controller.abort();
    // `key` carries query, mode, limit, filters and the retry count.
  }, [active, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const answered = active && settled?.key === key;
  let state: CEVSearchState;
  if (!enabled || typed === '') state = 'idle';
  else if (typed !== query) state = 'pending';
  else if (!client) state = 'idle';
  else if (!answered) state = 'loading';
  else state = settled.error !== undefined ? 'error' : 'done';

  // The previous response stays on screen while the next one is on its way, so the list does
  // not collapse on every keystroke; it never survives an error, a cleared field or a disable.
  const data = state === 'idle' || state === 'error' ? undefined : settled?.response;

  return {
    inputValue: input,
    setInputValue: (value) => {
      setOwn(value);
      onInputChange?.(value);
    },
    query,
    state,
    data,
    isStale: data !== undefined && !answered,
    error: state === 'error' ? settled?.error : undefined,
    retry: () => setAttempt((count) => count + 1),
  };
}
