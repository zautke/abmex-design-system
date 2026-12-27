import { rrf, rrfMax, RRF_K } from './rrf.js';
import type { SearchClient, SearchDegraded, SearchHit, SearchMode, SearchRequest, SearchResponse } from './types.js';

/** What one retrieval function answers; the engine fills in the rest of the response. */
export type ArmResult<M = unknown> = Pick<SearchResponse<M>, 'hits'> & Partial<Omit<SearchResponse<M>, 'hits' | 'requestedMode' | 'tookMs'>>;
export type Arm<F, M> = (request: SearchRequest<F>, signal?: AbortSignal) => Promise<ArmResult<M>>;

export interface SearchEngineOptions<F = Record<string, unknown>, M = unknown> {
  /** Keyword retrieval. Also what a degraded request is served from. */
  fulltext: Arm<F, M>;
  /** Vector retrieval. Without it, semantic and hybrid requests go through `degradeOn`. */
  semantic?: Arm<F, M>;
  /** The application's own fused retrieval (for example one SQL statement). Without it the engine runs both arms and fuses them with `rrf`. */
  hybrid?: Arm<F, M>;
  /**
   * Whether a failed semantic or hybrid request is served as full-text. Return the notice to
   * degrade, or null to let the error through. Default: always degrade, with the error's message.
   */
  degradeOn?: (mode: SearchMode, error: unknown) => SearchDegraded | null;
  /** Rank constant of the built-in fusion. @default 60 */
  rrfK?: number;
  /** How many candidates each arm is asked for by the built-in fusion. @default max(50, (limit + offset) * 2), so the pool always covers the requested page */
  poolFor?: (limit: number, offset: number) => number;
  /** Called at the start and end of each step, for telemetry. */
  onStep?: (step: string, status: 'start' | 'ok' | 'error', ms: number | null, counts?: Record<string, number>, detail?: Record<string, unknown>) => void;
}

const DEFAULT_LIMIT = 10;
/** An arm that holds more than it returned: it said so, or its total is above its hits. */
const truncated = (list: ArmResult) => list.hasMore === true || (list.total ?? 0) > list.hits.length;
const defaultPool = (limit: number, offset: number) => Math.max(50, (limit + offset) * 2);
const defaultDegrade = (_mode: SearchMode, error: unknown): SearchDegraded => ({
  reason: 'error',
  warning: `${error instanceof Error ? error.message : String(error)}; showing keyword results`,
});

/**
 * A SearchClient that dispatches on the request's mode, reports what was asked for and what was
 * served, times the request, and serves full-text when semantic or hybrid cannot run.
 */
export function createSearchEngine<F = Record<string, unknown>, M = unknown>(options: SearchEngineOptions<F, M>): SearchClient<F, M> {
  const { fulltext, semantic, hybrid, onStep } = options;
  const degradeOn = options.degradeOn ?? defaultDegrade;
  const k = options.rrfK ?? RRF_K;
  const poolFor = options.poolFor ?? defaultPool;

  const fused: Arm<F, M> = async (request, signal) => {
    if (!semantic) throw new Error('semantic search is not configured');
    const limit = request.limit ?? DEFAULT_LIMIT;
    const offset = request.offset ?? 0;
    const pool = { ...request, limit: poolFor(limit, offset), offset: 0 };
    const [keywordList, semanticList] = await Promise.all([fulltext({ ...pool, mode: 'fulltext' }, signal), semantic({ ...pool, mode: 'semantic' }, signal)]);
    // An arm that answered with its own fallback (keyword hits and a notice) is not a semantic list: serve keyword results and keep its notice.
    if (semanticList.degraded || (semanticList.mode && semanticList.mode !== 'semantic')) {
      return {
        ...keywordList,
        hits: keywordList.hits.slice(offset, offset + limit),
        // The page is cut from the candidate pool, so more exist when the pool holds more or the arm said so.
        hasMore: keywordList.hits.length > offset + limit || (truncated(keywordList) && offset < keywordList.hits.length),
        mode: 'fulltext',
        degraded: semanticList.degraded ?? { reason: 'error', warning: 'semantic search unavailable; showing keyword results' },
      };
    }
    const ranked = (hits: SearchHit<M>[]) => hits.map((hit) => ({ key: hit.id, score: hit.score, item: hit }));
    const all = rrf(
      { keyword: ranked(keywordList.hits), semantic: ranked(semanticList.hits) },
      // The keyword hit carries the highlighted snippet, so it wins when both lists have the hit.
      { k, merge: (kw, sem) => (kw ?? sem)! },
    );
    return {
      hits: all.slice(offset, offset + limit).map((entry) => ({ ...entry.item, score: entry.score, scoreKind: 'rrf' as const, scoreMax: rrfMax(k), ranks: entry.ranks })),
      // An arm that holds more than the pool makes the fused count a floor, not a total.
      ...(truncated(keywordList) || truncated(semanticList) ? {} : { total: all.length }),
      // A page past the pool is empty: claiming more there would make a reader page forever.
      hasMore: all.length > offset + limit || ((truncated(keywordList) || truncated(semanticList)) && offset < all.length),
      stats: { keyword: keywordList.hits.length, semantic: semanticList.hits.length, fused: all.length },
    };
  };

  const arms: Record<SearchMode, Arm<F, M>> = {
    fulltext,
    semantic: semantic ?? (() => Promise.reject(new Error('semantic search is not configured'))),
    hybrid: hybrid ?? fused,
  };

  async function step(mode: SearchMode, request: SearchRequest<F>, signal?: AbortSignal): Promise<ArmResult<M>> {
    const started = performance.now();
    onStep?.(mode, 'start', null);
    try {
      const result = await arms[mode]({ ...request, mode }, signal);
      onStep?.(mode, 'ok', performance.now() - started, { hits: result.hits.length, ...result.stats });
      return result;
    } catch (error) {
      onStep?.(mode, 'error', performance.now() - started, undefined, { error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  }

  return {
    async search(request, { signal } = {}) {
      const started = performance.now();
      let result: ArmResult<M>;
      let degraded: SearchDegraded | undefined;
      try {
        result = await step(request.mode, request, signal);
      } catch (error) {
        if (signal?.aborted || request.mode === 'fulltext') throw error;
        const notice = degradeOn(request.mode, error);
        if (!notice) throw error;
        degraded = notice;
        result = { ...(await step('fulltext', request, signal)), mode: 'fulltext' };
      }
      const response: SearchResponse<M> = { ...result, requestedMode: request.mode, mode: result.mode ?? request.mode, tookMs: performance.now() - started };
      if (degraded) response.degraded = degraded;
      return response;
    },
  };
}
