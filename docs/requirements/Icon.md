# Icon

**State 2: extend.** `Icon` and `Glyph` in `@abmex/ui-v2`. Source of truth: the design system. Gaps: 1.

## Purpose

`Icon` sizes an SVG and decides whether it has a name. `Glyph` draws the system's own marks.

## Consumer use

Control-bar icons of CodeBlock, the side-by-side option of the Output Selector, dismiss and expand marks.

## Required props and behaviour

Decorative unless named; colour from the text; sizes in rem. Exist. Glyphs needed: word wrap, two columns, copy, check, expand, collapse.

## Responsiveness

Fixed sizes (16, 20, 24 px at the default root) at every width, by design; never shrinks (`shrink-0`).

## Accessibility

With `label` it is an image with a name; without, it is hidden. Inside a named button it stays hidden.

## Content font

No text.

## Audit

- `packages/ui-v2/src/components/Icon/Icon.tsx:9-48` meets the requirement in full.
- `packages/ui-v2/src/components/Glyph/Glyph.tsx:47-110` ships close, plus, search, pencil, trash, more, message, eye, eye-off, external link, arrow up and square. None of the six above. `Glyph` takes any shapes as children (`:22`), so a consumer could draw them, but the system's own components need them.

### Responsiveness findings

None.

## Gaps

1. G1: six glyphs missing (`WrapGlyph`, `ColumnsGlyph`, `CopyGlyph`, `CheckGlyph`, `ExpandGlyph`, `CollapseGlyph`).

## Change list

1. Add the six to `Glyph.tsx` on the 24 by 24 grid, with the all-glyphs story. A hash mark for line numbers comes with G5 of [CodeBlock.md](CodeBlock.md).
