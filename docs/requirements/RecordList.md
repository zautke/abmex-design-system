# RecordList (windowed record and log container)

**State 3: build.** New component in `@abmex/ui-v2`. Source of truth: this requirement; owner ruling 2026-10-10 that debug surfaces take generic props and consumer renderers and belong in the base package. Gaps: 9.

## Purpose

A long, append-mostly list of records of uneven height, rendered by the consumer's own row renderer.

## Consumer use

Three lists in merlyn-otel: Raw (one row per stored record, up to about 3,000 px tall), Logs (many short rows, live), Errors (newest first, rows expand).

## Required props and behaviour

| Need | Contract |
|---|---|
| Rows | `items`, `getKey`, `renderItem`; `estimateSize` per item |
| Windowing, anchoring | As in [MessageList.md](MessageList.md), behaviours 1 to 11, from the same hook |
| Following | `follow: 'end' | 'start' | 'none'`. Logs follow the end; Errors insert at the start and follow it when the reader is there; Raw follows the end |
| Expanding rows | A row that changes height keeps its top edge in place |
| Header | Title, count, and a slot for filters and actions |
| Filtered count | The consumer can show how many rows its filter hides |
| Empty state | A slot, with a replaceable default text |
| Live rows | Appends in bursts are drawn at most once per frame |
| Resume | As in MessageList |

The component does not fetch, subscribe, filter, format times or know what a record is.

## Responsiveness (container width)

| Width | Requirement |
|---|---|
| 320 px | The header stacks: title, then the actions slot, which wraps. Rows never widen the list |
| 480 px | Title and actions on one line if they fit |
| 768, 1280 px | One line; rows fill the width. A row may lay itself out by the list's width: the list is a query container |

## Accessibility

- A list with a name; rows are list items carrying their position and the full count (`aria-posinset`, `aria-setsize`), because most rows are not in the page.
- No live region by default: a log stream would never stop talking.
- Keyboard scrolling; the focused row stays mounted.

## Content font

Row text, title and header controls: `text-sm`.

## Audit

- `@abmex/ui-v2` has no such component. `GridList` and `ListBox` with `Virtualizer` are selection widgets with grid and listbox roles. `Table` is for uniform columns.
- `packages/ai/src/components/TransportLogPanel/TransportLogPanel.tsx` is the nearest thing and does not suit:
  - it maps every entry (`:136`), without windowing;
  - it scrolls to the end, smoothly, on every append, also when the reader has scrolled up (`:50-53`);
  - it serialises the payload itself (`:146`), so a string payload is shown escaped;
  - its row layout and the texts "Clear buffer" and "No transport activity yet." are fixed (`:127`, `:133`, `:137-148`);
  - times are fixed to UTC, time of day only (`:139`);
  - text is `text-xs` and `text-2xs` (`:78`, `:140-145`);
  - it is in `@abmex/ai`, against the 2026-10-10 ruling.
- Its two-step clear confirmation (`:55-67`, `:85-119`) is worth reusing by a consumer through the actions slot.

### Responsiveness findings (TransportLogPanel)

No fixed width, no query. The entry head is `flex` without wrap (`:138`): at 320 px a long channel or label pushes the byte count out. The title row does not wrap (`:80`).

## Gaps

1. G1: component with consumer rows. 2. G2: windowing and anchoring. 3. G3: `follow` modes. 4. G4: expand in place. 5. G5: header with title, count and actions. 6. G6: empty state. 7. G7: frame-batched appends. 8. G8: resume control. 9. G9: list semantics under windowing.

## Change list

1. Write the class 2 proposal (`GOVERNANCE.md`) and the manifest first.
2. Build on `useWindowedRows`, in the pull request that adds the hook or the one after it.
3. Two compositions in stories: a log with filters, and tall records. Both with 10,000 rows, with recorded timings.
4. Afterwards, rebuild `TransportLogPanel` on `RecordList` and `RecordBlock` without changing its props. Separate pull request.
