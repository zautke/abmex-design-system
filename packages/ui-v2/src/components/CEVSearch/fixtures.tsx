// Shared by the tests and the stories: canned hits and clients that answer by hand.
import type { CEVSearchClient, CEVSearchHit, CEVSearchRequest, CEVSearchResponse } from '../../hooks/useCEVSearch';

export const HITS: CEVSearchHit[] = [
  { id: 'm1', title: 'Sodium citrate ratios', titleMarked: '<mark>Sodium citrate</mark> ratios', snippet: { text: 'Use 2% sodium citrate by weight of cheese.', marked: 'Use 2% <mark>sodium citrate</mark> by weight of cheese.' }, score: 2 / 61, scoreKind: 'rrf', scoreMax: 2 / 61, ranks: { keyword: 1, semantic: 1 } },
  { id: 'm2', title: 'Emulsifying salts', snippet: { text: 'Citrates and phosphates keep the fat from separating.' }, score: 1 / 61, scoreKind: 'rrf', scoreMax: 2 / 61, ranks: { keyword: null, semantic: 1 } },
  { id: 'm3', title: 'Mac and cheese sauce', snippet: { text: 'A smooth sauce with sodium citrate instead of a roux.', marked: 'A smooth sauce with <mark>sodium citrate</mark> instead of a roux.' }, score: 1 / 63, scoreKind: 'rrf', scoreMax: 2 / 61, ranks: { keyword: 3, semantic: null } },
];

export const respond = (request: CEVSearchRequest, extra: Partial<CEVSearchResponse> = {}): CEVSearchResponse => ({
  hits: HITS,
  requestedMode: request.mode,
  mode: request.mode,
  tookMs: 12,
  ...extra,
});

/** Answers every request at once with the canned hits, or with what `answer` returns. */
export function fakeClient(answer: (request: CEVSearchRequest) => Partial<CEVSearchResponse> | Error = () => ({})): CEVSearchClient & { requests: CEVSearchRequest[] } {
  const requests: CEVSearchRequest[] = [];
  return {
    requests,
    async search(request) {
      requests.push(request);
      const result = answer(request);
      if (result instanceof Error) throw result;
      return respond(request, result);
    },
  };
}

export const formatScore = (hit: CEVSearchHit) => ({ text: `${Math.round((hit.score / (hit.scoreMax ?? 1)) * 100)}%`, explanation: `Rank fusion score ${hit.score.toPrecision(3)}` });
