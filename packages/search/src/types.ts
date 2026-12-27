// The search contract: what a search UI sends and what any backend answers. No React, no I/O.

/** How a query is matched: keywords, meaning, or both fused by reciprocal rank. */
export type SearchMode = 'fulltext' | 'semantic' | 'hybrid';
export const SEARCH_MODES: readonly SearchMode[] = ['hybrid', 'fulltext', 'semantic'];

/**
 * What a hit's `score` measures. Scores of different kinds are not comparable.
 * - `rrf`: reciprocal rank fusion, the sum of 1/(k + rank) over the keyword and semantic lists;
 * - `cosine`: vector similarity;
 * - `ts_rank`: Postgres keyword rank, unbounded;
 * - `local`: a client-side matcher's own score (for example a fuzzy index).
 */
export type ScoreKind = 'rrf' | 'cosine' | 'ts_rank' | 'local';

/** The delimiters around a match in `titleMarked` and `snippet.marked`. Text, never parsed as HTML. */
export const MARK_OPEN = '<mark>';
export const MARK_CLOSE = '</mark>';

export interface SearchRequest<F = Record<string, unknown>> {
  query: string;
  mode: SearchMode;
  limit?: number;
  offset?: number;
  /** Defined by the application (a conversation id, a date range, an embedding space); the UI passes it through. */
  filters?: F;
}

export interface SearchDegraded {
  /** A short machine-readable cause, chosen by the backend. */
  reason: string;
  /** The sentence to show the user. */
  warning: string;
}

export interface SearchHit<M = unknown> {
  /** Stable key of the hit within one response. */
  id: string;
  title: string;
  /** The title with matches between MARK_OPEN and MARK_CLOSE. */
  titleMarked?: string;
  /** `text` is plain; `marked` has matches between MARK_OPEN and MARK_CLOSE. */
  snippet: { text: string; marked?: string };
  score: number;
  scoreKind: ScoreKind;
  /** The largest value this kind of score can take for this request, or null when unbounded. */
  scoreMax: number | null;
  /** Hybrid only: the hit's rank in each list, null when that list did not return it. */
  ranks?: { keyword: number | null; semantic: number | null };
  /** Which client produced the hit; set by `mergeClients`. */
  source?: string;
  /** The application's own payload: what a card shows beyond the contract and what navigation needs. */
  meta?: M;
}

export interface SearchResponse<M = unknown> {
  hits: SearchHit<M>[];
  /** The mode that was asked for. */
  requestedMode: SearchMode;
  /** The mode that was served; differs from `requestedMode` when `degraded` is set. */
  mode: SearchMode;
  /** Set when the requested mode could not run and full-text was served instead. */
  degraded?: SearchDegraded;
  total?: number;
  hasMore?: boolean;
  tookMs: number;
  /** Per source, when the response was merged from several clients. */
  sources?: Record<string, { error?: string; degraded?: SearchDegraded }>;
  /** Numbers the application adds for its own diagnostics. */
  stats?: Record<string, number>;
}

export interface SearchOptions {
  signal?: AbortSignal;
}

/** The one thing a search UI needs from a backend. */
export interface SearchClient<F = Record<string, unknown>, M = unknown> {
  search(request: SearchRequest<F>, options?: SearchOptions): Promise<SearchResponse<M>>;
}

/** `value` as a SearchMode, or `fallback` when it is not one. */
export function parseSearchMode(value: string | null | undefined, fallback: SearchMode = 'hybrid'): SearchMode {
  return value != null && (SEARCH_MODES as readonly string[]).includes(value) ? (value as SearchMode) : fallback;
}
