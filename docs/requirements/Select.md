# Select

**State 2: extend.** Package `@abmex/ui-v2`. Source of truth: the design system. Gaps: 2.

## Purpose

One choice, or several, from a list in a popover.

## Consumer use

Filters of the Logs tab: level, context, conversation. The conversation picker in merlyn-otel's header is a temporary native element: it stays native until production's drawer replaces it, and is not a use of this component.

## Required props and behaviour

Controlled selection, label (visible or `aria-label`), placeholder, disabled, long option texts, a few hundred options. Exist, except as listed under gaps.

## Responsiveness (container width)

At 320 px the trigger shrinks with its container and truncates the value; the popover is never wider than the viewport. At 480 px and more, several selects share a row.

## Accessibility

React Aria's select: listbox, typeahead, focus return. The full text of a truncated value is available in the list.

## Content font

Trigger, value, options, description: `text-sm`.

## Audit

`packages/ui-v2/src/components/Select/Select.tsx`

- Parts and state are complete (`:109-122`). The trigger is the ABMEX `Button` (`:111`), so `text-sm`; options are `text-sm` (`ListBox.tsx:30`).
- The value truncates (`:35`) and the trigger is `w-full` (`:34`), but the root is only `flex flex-col gap-1` (`:32`), without `min-w-0`. As an item of a flex row its automatic minimum width is that of the untruncated text, so a long value pushes the row wide.
- The popover has a minimum width (`:37`) and no maximum. A conversation title of 200 characters makes it as wide as the text allows.

### Responsiveness findings

The two points above. No fixed width, no query. The popover's height is capped (`max-h-72`).

## Gaps

1. G1: root cannot shrink in a row. 2. G2: popover width has no limit.

## Change list

1. `min-w-0` on the root.
2. A maximum popover width from the available space, and truncated or wrapped options.
3. Story: three selects in a 320 px row with long texts.
