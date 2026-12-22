// Reciprocal rank fusion (Cormack, Clarke and Büttcher, SIGIR 2009): score(d) = Σ 1/(k + rank(d)).

export interface Ranked<T> {
  /** What the two lists are joined on. */
  key: string;
  score: number;
  item: T;
}

export interface Fused<T> {
  key: string;
  score: number;
  ranks: { keyword: number | null; semantic: number | null };
  item: T;
}

export interface RrfOptions<T> {
  /** The rank constant. @default 60 */
  k?: number;
  /** What a result looks like given the item from each list; one of the two is undefined when only one list returned it. */
  merge: (keyword: T | undefined, semantic: T | undefined) => T;
}

export const RRF_K = 60;

/** The best possible fused score: first in both lists. */
export function rrfMax(k: number = RRF_K): number {
  return 2 / (k + 1);
}

/** Competition ranks, as SQL RANK(): equal scores share a rank and the next rank skips. */
function ranksOf<T>(list: Ranked<T>[]): Map<string, { rank: number; item: T }> {
  const sorted = [...list].sort((a, b) => b.score - a.score);
  const out = new Map<string, { rank: number; item: T }>();
  let rank = 0;
  sorted.forEach((entry, index) => {
    if (index === 0 || entry.score !== sorted[index - 1]!.score) rank = index + 1;
    if (!out.has(entry.key)) out.set(entry.key, { rank, item: entry.item });
  });
  return out;
}

/**
 * Fuse a keyword list and a semantic list by rank. A key missing from a list gets no credit from
 * it. The result is ordered by score, highest first, then by key, so the order is deterministic.
 */
export function rrf<T>(lists: { keyword: Ranked<T>[]; semantic: Ranked<T>[] }, options: RrfOptions<T>): Fused<T>[] {
  const k = options.k ?? RRF_K;
  const keyword = ranksOf(lists.keyword);
  const semantic = ranksOf(lists.semantic);
  const keys = new Set([...keyword.keys(), ...semantic.keys()]);
  const out: Fused<T>[] = [];
  for (const key of keys) {
    const kw = keyword.get(key);
    const sem = semantic.get(key);
    out.push({
      key,
      score: (kw ? 1 / (k + kw.rank) : 0) + (sem ? 1 / (k + sem.rank) : 0),
      ranks: { keyword: kw?.rank ?? null, semantic: sem?.rank ?? null },
      item: options.merge(kw?.item, sem?.item),
    });
  }
  return out.sort((a, b) => b.score - a.score || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}
