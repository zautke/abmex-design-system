# InlineAlert

**State 2: extend.** Package `@abmex/ui-v2`. Source of truth: the design system. Gaps: 2.

## Purpose

A notice in the flow of the page beside what it is about.

## Consumer use

merlyn-otel's error banner and the error above the composer: title, meaning, a details link and a dismiss control. Toasts and the floating indicator are not this component.

## Required props and behaviour

Tone, title, body, one or more controls, a replaceable role, attributes passed to the root (the consumer puts `data-code` on it). Exist, except several controls side by side.

## Responsiveness (container width)

At 320 px the controls move below the text if text and controls do not fit on one line; the text never shrinks to a narrow column. At 480 px and more they sit beside the text.

## Accessibility

`alert` for danger, `status` otherwise, overridable. The tone is also said in words. Dismiss is named and returns focus sensibly; the consumer owns removal.

## Content font

Title and body: `text-sm`.

## Audit

`packages/ui-v2/src/components/InlineAlert/InlineAlert.tsx`: tone, title, body, action, slot props and passed attributes exist (`:42-88`); the root is `text-sm` (`:15`); long words break (`:18`). `action` takes any node, so dismiss and details can go in it. The action part is only `shrink-0` (`:19`): two controls have no gap, and it always sits beside the text (`:15`).

### Responsiveness findings

No fixed width, no query. With two controls at 320 px, the unshrinkable action takes the space and the text becomes a narrow column.

## Gaps

1. G1: layout for several controls. 2. G2: controls below the text when narrow.

## Change list

1. `flex flex-wrap items-center gap-1` on the action part.
2. `flex-wrap` on the root with a sensible minimum basis for the content part, so it wraps without a query.
3. Story: banner with details and dismiss, at 320 px.
