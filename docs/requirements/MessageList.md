# MessageList (windowed chat container)

**State 2: extend.** `MessageList` in `@abmex/ai`, over a new windowing hook in `@abmex/ui-v2`. Source of truth: the behaviour of merlyn-otel's chat list, restated below. Gaps: 9.

## Purpose

The scrolling log of a conversation that stays fast and holds the reader's place at any length.

## Consumer use

merlyn-otel's Chat view, today `WindowedChat` in `src/otel/chat/Views.tsx:54-81` over `windowing.ts`. Those files are temporary and distribution-only: **their code does not enter the design system.** This file restates the behaviour, and the implementer builds from it.

## Required behaviour

**Windowing**
1. Only rows in the viewport plus a set number beyond each edge are mounted. A spacer keeps the scrollbar honest.
2. Rows have any height. An estimate per row is used until the row is measured. One measured row does not cause a full rebuild.
3. 10,000 rows open, scroll and stream without a visible pause; the consumer's own list has been exercised at 40,000 keys. Record numbers, not adjectives.
4. The focused row stays mounted when it scrolls out of the window, so focus is not lost.
5. Rows keep their identity (key) when rows are added before or after them.

**Anchoring**, applied before paint
6. Within 40 px of the end, the list is pinned: it stays at the end while the last row grows or rows are appended.
7. Otherwise the first visible row keeps its distance from the top when rows above it change height or are prepended.
8. A move by the reader always wins over an anchor correction, also when the scroll event has not arrived yet.
9. The browser's own scroll anchoring is off, so an offset is never corrected twice; the scrollbar gutter is stable, so a scrollbar does not re-measure every row.
10. A list hidden with `display: none` keeps its measurements and position.
11. No "ResizeObserver loop" window error.

**Following and resuming**
12. Sending a message returns to the end, even after scrolling up. Opening another conversation opens at its end.
13. When not at the end, a resume control is shown; it jumps to the end and pins there.
14. While text streams, the list does not use smooth scrolling.

**Skeleton rows**
15. A row whose content is not ready shows a placeholder of roughly the right height, and the interface never waits for text. The placeholder is hidden from assistive technology.

## Responsiveness (container width)

At 320, 480, 768 and 1280 px: rows fill the width less the inline padding; no horizontal scroll; a width change re-measures rows and keeps the anchor.

## Accessibility

- `role="log"` with a name. Windowing mounts old rows while scrolling, so a live region on the scroller would read history aloud: live announcements must be switchable off, and the consumer then announces finished replies itself.
- Row markup stays valid: `ChatBubble` renders an `li`, so its parent is a list.
- The scroller is reachable by keyboard; Page Up, Page Down, Home and End scroll it.

## Content font

Row text is content (`text-sm`, set by the bubble). The resume label is a control label: `text-sm`.

## Audit

`packages/ai/src/components/MessageList/MessageList.tsx`

- Renders every child (`:123`). No windowing, measuring or anchoring of prepended rows.
- Pinning: 40 px threshold (`:8`), freeze and resume (`:90-107`), return on the user's own message (`:81-88`). It follows only when `scrollKey` changes (`:88`), so growth of a row is followed only if the consumer changes the key on every chunk.
- Resume label `↓ Resume` is fixed (`:133`) and set to `text-xs` (`:131`).
- `aria-live="polite"` cannot be changed (`:116`); props go to the wrapper, not to the log.
- No skeleton row.
- The resume part is private (`:125`). v1 exported `ScrollResumeButton`, which merlyn-otel imports.

`@abmex/ui-v2` `Virtualizer` re-exports React Aria's (`packages/ui-v2/src/components/Virtualizer/index.ts`). It works inside collection components (ListBox, GridList, Table, Tree), whose roles are wrong for a log of selectable text. Its engine has end anchoring (react-stately 3.52.0, `ScrollAnchor.d.ts`), reached only through `UNSTABLE_getScrollAnchorInfo` on a layout, and no shipped layout implements it. Not usable for this list as it stands.

### Responsiveness findings

No fixed width, no query; `min-w-0` on wrapper and list (`:110`, `:121`), `overflow-x-hidden` clips rather than scrolls. The resume pill uses `right-3`, not a logical property.

## Gaps

1. G1: windowing with variable, measured rows (1 to 3, 5).
2. G2: focused row kept (4).
3. G3: pinning that follows growth without a changing key (6).
4. G4: anchoring when not pinned, and reader-wins (7, 8, 9).
5. G5: correct behaviour while hidden, no observer error (10, 11).
6. G6: skeleton row (15).
7. G7: live announcements switchable.
8. G8: resume label replaceable, on the content size.
9. G9: row estimate supplied by the consumer.

## Change list

1. New hook in `@abmex/ui-v2`, `useWindowedRows`: keys, estimate, gap, padding, overscan in; scroller ref, mounted rows, total height, at-end flag and scroll-to-end out. [RecordList.md](RecordList.md) uses it too. It is a new surface (class 2). A third-party virtualiser would be a new dependency: propose it with size and licence if the hook proves the worse choice.
2. `MessageList` gains `windowed?: boolean` (default `false`) and `estimateRowSize`. It windows its keyed children, so there is still one way to give it rows. Creating 10,000 child elements per list change is the known cost: measure it, and stop for a design decision if it is visible.
3. Add `live?: 'polite' | 'off'`, `resumeLabel`, and a skeleton look usable inside a bubble.
4. Tests for each numbered behaviour. Anchoring and measuring need a real browser: jsdom has no layout.
