# MarkdownRenderer

**State 2: extend.** Package `@abmex/ui-v2` (own subpath, and `/light`). Source of truth: the design system. Gaps: 3.

## Purpose

GitHub-flavoured Markdown drawn with system parts.

## Consumer use

Assistant replies in merlyn-otel's Chat view, streaming and settled.

## Required props and behaviour

`content`; fenced code through `CodeBlock` with its options passed down (`codeBlockProps`); safe links; tables that scroll inside themselves; unfinished Markdown while streaming must not throw. All exist.

## Responsiveness (container width)

At 320 px: text wraps, tables and unwrapped code scroll inside themselves, nothing widens the bubble. 480, 768 and 1280 px: the same; a reading measure is the consumer's choice.

## Accessibility

Heading levels follow the source. A table that scrolls is reachable by keyboard. Task boxes are named.

## Content font

Body `text-sm`. Headings may be larger: that is their purpose. Inline code is content.

## Audit

`packages/ui-v2/src/components/MarkdownRenderer/useMarkdownRenderer.tsx`

- Body `text-sm leading-relaxed` (`:16`); GFM (`:130`); link sanitising and `rel` (`:97`, `:132`); fences by language (`:90-91`); `codeBlockProps` (`:67`, `:92`); stable renderer identities (`:123-126`).
- The table wrapper scrolls (`:110`) but has no `tabIndex` and no name.
- Inline code is `text-[0.85em]` (`:20`): 11.9 px inside a 14 px body, and an arbitrary value, which `STYLEGUIDE.md` section 4 rule 2 forbids.
- The code in fences takes `CodeBlock`'s size, today `text-xs`.
- The whole document is parsed again for each change of `content`. Cost for long streaming replies: not measured.

### Responsiveness findings

No fixed width, `min-w-0 max-w-full` (`:16`), no query. The root is `overflow-x-hidden`, so an element that neither wraps nor scrolls is cut off without a sign. Tables and code are covered.

## Gaps

1. G1: keyboard access to scrolling tables. 2. G2: inline code size. 3. G3: a measured cost for a long streaming reply, and a fix if it is visible.

## Change list

1. `tabIndex={0}`, `role="region"` and a replaceable name on the table wrapper; ideally only when it overflows (`useOverflowEdges`).
2. Inline code inherits the body size.
3. Measure with a 20,000-character reply in 500 updates, and record it in the pull request.
4. No change for fences: G9 in [CodeBlock.md](CodeBlock.md) covers them.
