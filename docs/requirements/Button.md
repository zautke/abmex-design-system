# Button

**State 2: extend.** Package `@abmex/ui-v2`. Source of truth: the design system. Gaps: 1.

## Purpose

An action.

## Consumer use

Dismiss, details, show all, render again, and the controls inside the other components listed here.

## Required props and behaviour

Variants, sizes, disabled and pending states, `onPress`, ref, `aria-label`. All exist. A label never leaves the button's box.

## Responsiveness (container width)

At 320 px a label that does not fit is cut with an ellipsis on one line; the height does not change. At other widths the button keeps its natural width.

## Accessibility

Native button, visible focus, at least 24 by 24 px. `sm` is 28 px high.

## Content font

`sm` and `md` labels: `text-sm`. `lg` is `text-base` and serves prominence, which the content-size rule allows.

## Audit

`packages/ui-v2/src/components/Button/Button.tsx`: everything above exists (`:12-32`, `:46-66`). This is the component behind `@abmex/ai`'s own "New Chat" button (`ConversationsDrawer.tsx:94-105`).

The recipe has a fixed height (`:26-28`) and neither `whitespace-nowrap` nor truncation (`:13-17`): in a narrow container a label of two words wraps to two lines and leaves the box. Production's v1 button does not wrap (`white-space: nowrap`, `@heroui/styles` 3.2.2 `button.css:5`).

### Responsiveness findings

Fixed heights in rem, no fixed width, no query. The wrapping above is the one finding.

## Gaps

1. G1: labels wrap out of a fixed-height box.

## Change list

1. `whitespace-nowrap` in the base recipe. For truncation the label needs its own element with `min-w-0 truncate`; document that composition instead of wrapping every child. ToggleButton, CopyButton and the Select trigger inherit the fix.
