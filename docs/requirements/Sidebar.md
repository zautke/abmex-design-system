# Sidebar

**State 2: rebuild.** Package `@abmex/ui-v2`. Source of truth: this requirement. The Sidebar of 0.0.41 to 0.0.43 works, but it is not composed from the system. Status: proposed 2026-12-27, waits for the owner.

## Purpose

The frame of an app's navigation beside its content: a column that collapses and can be resized, with a header, a scrolling body and a footer. It owns the frame. The rows in it are the system's list.

## Consumer use

claude-export-viewer: 320 px wide, collapsed to nothing from a control of the app; a header with a title, icon buttons and tabs; one of three bodies (chats, exports, lab); 522 or more conversations in the exports list, loaded page by page while scrolling; a remove button on each row; a footer line.

## Required behaviour

1. **Collapse:** controlled and uncontrolled; to nothing, or to a strip that keeps the rows as icons.
2. **Resize:** by pointer and keyboard, between a minimum and a maximum; can be left out.
3. **Rows:** a link or a button, with icon, label, second line, current state, and separate controls at the end that are reached by keyboard.
4. **Load more, until done:** generic, additive and **off unless the consumer uses the part**. The consumer sets the page size. The next page is asked for as the end comes near, and again while the pages do not fill the view, until there is no more. A failed page stops the loading and shows Retry. Nothing in it knows conversations.
5. **No storage, no network, no app names.** The consumer keeps width and collapse if it wants to.

## Composition (Composable Compound Components)

Every part is reached by dot notation and rendered by a system component. No part renders a raw React Aria button or link.

| Part | Composed of | Replaces |
|---|---|---|
| `Sidebar` | React Aria's `Disclosure` state on a `<nav>` | Own collapse state, own ids |
| `Sidebar.Trigger` | `IconButton` with a `Glyph`, in Disclosure's trigger slot | Raw button, hand-drawn svg, hand-wired `aria-expanded` and `aria-controls` |
| `Sidebar.Header`, `Sidebar.Footer` | `LayoutContainer` | `<div>` |
| `Sidebar.Content` | `Disclosure.Panel` | `<div>` with `hidden` |
| `Sidebar.List` | `GridList` | nothing; the rows had no list |
| `Sidebar.Section`, `Sidebar.SectionHeader` | `GridList.Section`, `Header` | `Group`, `GroupLabel` |
| `Sidebar.Item` | `GridList.Item`, `Icon`, `Text` | Raw link or button in a `<div>` |
| `Sidebar.LoadMore` | `GridList.LoadMoreItem` (React Aria's own sentinel), `ProgressBar`, `InlineAlert` with `Button` | The hidden row in `Content` and the own scroll observer |
| `Sidebar.Rail` | React Aria's `useMove` on a focusable separator | unchanged; the one part with no system counterpart |

`Sidebar.LoadMore` takes `pageSize`, `hasMore`, `isLoading`, `isError`, `onLoadMore({ pageSize })`, `scrollOffset` and its labels. The Sidebar's own context carries only "inside the root", `unstyled` and the Rail's width.

## Accessibility

- The rows are one tab stop with arrow keys and typeahead, from `GridList`. The controls at a row's end are reached with the arrow keys. 0.0.43 has a tab stop on every row: more than 500 in the consumer.
- The current row is announced. Loading and failure are announced once, politely.
- Collapsed to nothing, no part can be focused. Collapsed to icons, every row keeps its name.

## Content font

Row label: the standard content size (the "New Chat" label). Second line and section header: one step smaller.

## Exemptions from the React Aria parity check

0.0.41 added seven. This rebuild removes them, except `Rail`: React Aria's `Separator` cannot be focused or moved. That one needs the owner's approval.

## Tests that must fail without the behaviour

Pages load until done; a page arriving in the same render as its loading state; pages that do not fill the view; failure, then Retry; nothing loads without `LoadMore`; arrow keys through rows and row controls; collapse by the trigger and from outside, with focus inside; resize limits, right-to-left; the consumer's own `id` on `Content`.

## To prove first (UNVERIFIED)

1. `GridList.LoadMoreItem` goes on by itself while pages do not fill the view, and after a page that arrives in the same render.
2. Collapse to icons with `Disclosure.Panel`, which hides its content when closed.
3. 522 rows scroll smoothly without `Virtualizer`; otherwise it is part of the rebuild.

If one of these fails, the finding comes back here before code works around it.

## Consumer migration

Breaking for 0.0.41 to 0.0.43: `Group` and `GroupLabel` are renamed, rows move into `Sidebar.List`, `infiniteScroll` on `Content` becomes `Sidebar.LoadMore`. The only consumer is claude-export-viewer 0.7.9, which is not deployed; it migrates in the same pass. No alias is kept.
