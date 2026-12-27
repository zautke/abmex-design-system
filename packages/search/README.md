# @abmex/search

The search contract and its logic, with no UI and no dependencies. A search UI (for example `CEVSearch` in `@abmex/ui-v2`) takes a `SearchClient`; a backend answers with a `SearchResponse`. Retrieval itself (SQL, vector index, embedding) stays in your application.

The package is ES modules only. `import` works everywhere; `require('@abmex/search')` works on Node 20.19 and later, which load ES modules through `require`.

```ts
import { createSearchEngine, httpSearchClient, mergeClients, formatScore, rrf } from '@abmex/search';
```

## Browser

```ts
const client = httpSearchClient({ url: '/api/search' });            // GET ?q=&mode=&limit=&offset=&<filters>
const client = httpSearchClient({ url: '/api/v1/search', method: 'POST' }); // JSON body = the SearchRequest
const both = mergeClients({ export: client, drafts: localClient }); // each source settles on its own
```

`formatScore(hit)` returns the text for a card and a sentence naming what the number measures (`rrf`, `cosine`, `ts_rank`, `local`).

## Server

```ts
const engine = createSearchEngine({
  fulltext: (request, signal) => keywordSearch(request),   // required; also serves a degraded request
  semantic: (request, signal) => vectorSearch(request),    // optional
  hybrid:   (request, signal) => fusedInSql(request),      // optional; without it the engine fuses both arms with rrf()
  degradeOn: (mode, error) => ({ reason: 'embedder_unavailable', warning: 'Showing keyword results' }), // or null to rethrow
  onStep: (step, status, ms, counts, detail) => {},        // telemetry
});
const response = await engine.search({ query, mode: 'hybrid', limit: 20 });
```

The engine reports `requestedMode` and the served `mode`, times the request, and serves full-text with `degraded` set when semantic or hybrid cannot run. A full-text failure and an aborted request are never degraded.

`rrf({ keyword, semantic }, { k, merge })` is reciprocal rank fusion with SQL `RANK()` semantics (ties share a rank), ordered by score then key. `rrfMax(k)` is the best possible score, `2 / (k + 1)`.

## Highlights

`titleMarked` and `snippet.marked` are text with matches between `MARK_OPEN` (`<mark>`) and `MARK_CLOSE` (`</mark>`). They are delimiters, not HTML: render them with `HighlightedText startSel="<mark>" stopSel="</mark>"`.
