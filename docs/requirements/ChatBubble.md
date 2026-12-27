# ChatBubble

**State 2: extend.** Package `@abmex/ai`. Source of truth: the design system (production uses the same component from frozen `@abmex/ui`). Gaps: 4.

## Purpose

One chat message, mirrored by role.

## Consumer use

Every row of merlyn-otel's Chat view: user text as typed, assistant Markdown, a streaming caret, an error, and a line under the bubble that says why a reply ended.

## Required props and behaviour

`role`, `children`, `streaming`, `error`, `footer`, as today. The error stays readable. An error on a message restored from storage, or mounted again while scrolling, is not announced again.

## Responsiveness (container width)

At every width: the bubble is at most 85 % of the row, long words break, wide children scroll inside themselves. At 320 px a code block in the bubble keeps its control bar usable.

## Accessibility

A list item inside a list. The author is known without seeing the side or colour. Error text meets 4.5:1.

## Content font

Body and error text: `text-sm`. The footer's ending label is secondary metadata.

## Audit

`packages/ai/src/components/ChatBubble/ChatBubble.tsx`

- All five props exist (`:8-27`). Body `text-sm` (`:44`).
- `error` puts `opacity-70` on the box that also holds the error text (`:48`, `:56`). The text's colour role is held to 4.5:1 at full opacity, so at 70 % it is likely to fall below. Contrast not measured: UNVERIFIED.
- The error is `role="alert"` whenever it is rendered (`:56`). In a windowed list, scrolling a failed message into view announces it again.
- The author is exposed as `data-role` only (`:38`); there is no text for assistive technology.
- Error text is `text-xs` (`:56`).
- `rounded-br-sm` and `rounded-bl-sm` (`:46-47`) are physical, while `items-end`/`items-start` are logical: in right-to-left text the tail is on the wrong side.
- The header comment says `--color-chat-bubble-*` tokens theme it (`:2`); the code uses `bg-surface-2` and `bg-surface` (`:46-47`).

### Responsiveness findings

No fixed width: `max-w-[85%]`, `min-w-0`, `overflow-wrap: anywhere` (`:44`). `overflow-hidden` clips a child that does not scroll itself. No query. Sound at all four widths, read from code.

## Gaps

1. G1: error text dimmed with the bubble. 2. G2: repeated announcement. 3. G3: author name for assistive technology. 4. G4: error on the content size, and logical corners.

## Change list

1. Move the dimming to the body, off the error.
2. Add `announceError?: boolean` (default `true`, today's behaviour).
3. Add `authorLabel?: string`, visually hidden, with English defaults.
4. `text-sm` for the error, `rounded-ee-sm`/`rounded-es-sm` for the tail; correct the comment.
