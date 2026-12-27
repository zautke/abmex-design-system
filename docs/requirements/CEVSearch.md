# CEVSearch

**State: extend.** Packages `@abmex/ui-v2` (`CEVSearch`, `useCEVSearch`) and `@abmex/search`. Source of truth: the design system. Approved by the owner on 2026-12-27. Research: kb `projects/shared-design-system/research/search-component-2026-12-27/`.

## Purpose

Search as you type over any backend, inline in a sidebar or in a dialog. The app injects the client; the component neither fetches nor stores.

## Consumer use

chatgpt-index (sidebar) and claude-export-viewer (sidebar and dialog): one person searching thousands of AI conversations by words, by meaning, or both.

## Required corrections

1. A pre-filled query is reported through `onQueryChange` once, at mount.
2. The field has a clear button while it holds text.
3. A failed source of a merged client can be retried while the others' hits stay.
4. Retry, a recent query, and the actions on an empty answer leave focus in the field.
5. An option is named by its title and described by its snippet. A long snippet in the compact card is cut around its first match, so the match is visible.
6. The summary says "top" only when there is more. Its timing is not read aloud; "Searching…" is announced for a request, not for typing; a failure is announced once.
7. Text in IME composition is not sent. Enter and a recent query send at once, without the debounce.
8. Hits of an earlier query are marked (`data-stale`) and dimmed after a short delay.
9. `mergeClients` passes on `total` and `hasMore`.

## Required additions

All are optional and change nothing until used, except the mode suggestions on an empty answer.

| Prop | Behaviour |
|---|---|
| `maxLimit` | Above `limit`, a "Show more" button follows the list while there is more. Each press asks again with `limit` more hits, up to `maxLimit`. It never sends `offset`: a hybrid backend ranks a pool that depends on it, so pages could repeat hits. The rows stay while it loads, and stay if it fails. |
| `groupBy(hit)` | Returns `{ id, title }`. Hits are listed under one heading per group, groups in the order of their best hit, each heading with its count. A card in a group does not repeat a title equal to the heading. |
| `toolbar` | Controls of the app (filters, sort, density) between the field and the list. |
| `activeFilters`, `onRemoveFilter`, `onClearFilters` | The filters in effect as removable tags. The app owns the values and passes them in `filters`. |
| `getHref(hit)` | The option is a link, so it opens in a new tab with the usual keys. |
| `onAction(hit, { position, query, mode })` | The second argument says which rank was picked for which query. |

On an empty answer the component offers the other modes, and clearing the filters when `onClearFilters` is given. It never switches mode by itself.

## Accessibility

The list stays a listbox with the caret in the field. No control sits inside an option: Show more, the empty-answer actions and Retry are beside the list.

## Not in scope

Colours and the result-card redesign (pinned by the owner), preview pane, result cache, a shortcut to open the dialog, typed operators, generated answers.
