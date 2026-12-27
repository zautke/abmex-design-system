# Split layout

**State 2: extend.** `LayoutContainer` in `@abmex/ui-v2`. Source of truth: this requirement (owner, 2026-12-26). Gaps: 3.

## Purpose

Two panes side by side when there is room, one above the other when there is not.

## Consumer use

merlyn-otel shows Chat and Raw together in a side panel whose width the user sets.

## Required props and behaviour

- Side by side at a container width of 720 px (45rem) or more, stacked below. The width is the container's own, never the window's.
- Equal panes. Each pane scrolls by itself, side by side and stacked; the layout has the height it is given and does not grow.
- With one pane hidden (`display: none`), the other fills the layout. A change between one and two panes does not remount either.
- The threshold is a prop with 45rem as its default.
- Not needed now, so not included: a drag handle, unequal panes, more than two panes.

## Responsiveness (container width)

| Width | Result |
|---|---|
| 320, 480 px | Stacked; each pane gets half the height |
| 768, 1280 px | Side by side |

719 px stacks and 720 px does not: both are test cases.

## Accessibility

Reading and tab order is the source order in both arrangements. A scrolling pane is reachable by keyboard and named by the consumer.

## Content font

No text of its own.

## Audit

- `packages/ui-v2/src/components/LayoutContainer/LayoutContainer.tsx:9-20`: flex, grid or block, with direction, gap, alignment and wrap. `display="grid"` sets no columns. Nothing reacts to width.
- `ChatColumnLayoutContainer` and `ChatMainLayoutContainer` in `@abmex/ai` add a region name and CSS containment on top of it (`ChatColumnLayoutContainer.tsx:20-33`). They arrange nothing.

### Responsiveness findings

No fixed width; `min-w-0` on the root (`:10`). No container or viewport query in this component, nor in any component of either package (search of `packages/ui-v2/src/components` and `packages/ai/src/components`, 2026-12-26).

## Gaps

1. G1: the two-pane arrangement with a container-width threshold. 2. G2: equal, independently scrolling rows when stacked. 3. G3: the threshold prop.

## Change list

1. Add `display="split"` and `splitAt` (default `45rem`) to `LayoutContainer`.
2. Suggested CSS, one element and no query: a grid with `grid-auto-rows: minmax(0, 1fr)` and `grid-template-columns: repeat(auto-fit, minmax(min(100%, calc((var(--split-at) - gap) / 2)), 1fr))`. Two half-threshold columns fit exactly from the threshold on; `auto-fit` removes the empty track when a pane is hidden. UNVERIFIED in a browser: this audit ran none.
3. A third visible child would open a third column on a wide layout. Document two panes as the contract.
4. Browser test at 719, 720 and 721 px, with one and two visible panes.
