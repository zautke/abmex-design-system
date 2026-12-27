# CopyButton

**State 2: extend.** Package `@abmex/ui-v2`. Source of truth: the design system; icon behaviour from blogg. Gaps: 3.

## Purpose

Copies a text and says whether it worked.

## Consumer use

In every `CodeBlock`, and for ids and checksums in record headers.

## Required props and behaviour

`value`; injectable copy; confirmation that resets. Exist. In addition: an icon-only look, and a failure the user can see.

## Responsiveness (container width)

In a 320 px control bar it is icon-only or keeps one width: the change from "Copy" to "Copied" does not move its neighbours.

## Accessibility

Always named. Success and failure are announced. The announcement also works when the consumer sets `aria-label`.

## Content font

Label: `text-sm`.

## Audit

`packages/ui-v2/src/components/CopyButton/CopyButton.tsx`

- Copy, reset and the plain-HTTP fallback exist (`:42-63`, `:77-86`). The label is `text-sm` through Button `sm` (`:66`).
- `children` is omitted from the props (`:15`) and the content is always the text label (`:88`): no icon.
- A failure only calls `onCopyError` (`:83-85`). Without that callback nothing is shown.
- Success is announced from an `aria-live` span inside the button (`:88`). `CodeBlock` sets `aria-label` on the button (`useCodeBlock.tsx:121`), so its accessible name does not change to "Copied". Whether the inner region is still announced depends on the screen reader: UNVERIFIED.
- The button's width follows its label.

### Responsiveness findings

No fixed width, no query. The width change is the one finding.

## Gaps

1. G1: icon-only look, with the check mark on success. 2. G2: visible and announced failure, and announcement independent of `aria-label`. 3. G3: stable width.

## Change list

1. `iconOnly?: boolean`, on the `IconButton` recipe, with the copy and check glyphs from [Icon.md](Icon.md); a tooltip carries the text.
2. `failedLabel` (default "Not copied") as a third state; put the live region beside the button, not in it.
3. Lay both labels in one grid cell, so the wider one sets the width.
