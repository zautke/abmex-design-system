# OutputSelector

**State 2: extend.** Package `@abmex/ui-v2`, on `ToggleButtonGroup` and `ToggleButton`. Source of truth: this requirement (owner, 2026-12-26). Gaps: 5.

## Purpose

A single choice among a few views, shown as one joined control. "Output Selector" is the consumer's name for its use; the system part stays generic and is not named after it.

## Consumer use

merlyn-otel's header: **Chat**, side by side (icon only), **Raw**.

## Required props and behaviour

- Exactly one option is always selected. Controlled: `value` and change callback.
- Two or more options; each is text, or an icon with an accessible name.
- The middle option is `aria-label="Chat and Raw side by side"` with a two-column glyph. The consumer supplies the string.
- Joined look: one frame, dividers, no gaps. The icon option has the same height as the text options.
- No uppercase or tracking of its own.

## Responsiveness (container width)

At 320 px the three options stay on one line beside other header controls (`Chat`, icon, `Raw` need about 9rem; estimate, not measured). The control never wraps inside an option and never shrinks an option below its text. At 480, 768 and 1280 px it keeps its natural width.

## Accessibility

Radio group with radios, arrow keys, one tab stop, a group name. The icon option has a tooltip with the same text as its name. Selection is not shown by colour alone.

## Content font

Option labels: `text-sm`.

## Audit

- `packages/ui-v2/src/components/ToggleButtonGroup/ToggleButtonGroup.tsx:8`: `inline-flex gap-1`, separate buttons. React Aria gives single selection the roles `radiogroup` and `radio` (react-aria 3.54.0, `useToggleButtonGroup.mjs:22,45`).
- `packages/ui-v2/src/components/ToggleButton/ToggleButton.tsx:9`: Button recipe plus `selected:bg-primary-soft`. Accepts any child and `aria-label`, so an icon-only option works today but is `px-2`/`px-3`, not square.
- `packages/ai/src/components/MessageViewToggle/MessageViewToggle.tsx:8,36-37`: fixed to `text` and `json`, with fixed labels. Not extensible to three options without a new contract; `STYLEGUIDE.md` section 3 names this shape as the one to avoid.
- `@abmex/ui` v1 `SegmentedControl` (what merlyn-otel uses today) is frozen and is a thin wrapper over the same pattern (`packages/ui/src/components/status/SegmentedControl.tsx`).
- Text size: the buttons are `text-sm` through the Button recipe. `MessageViewToggle` also sets `text-xs uppercase tracking` on the group (`:34`); the size has no effect on the labels, the other two do.

### Responsiveness findings

No fixed width and no query. `inline-flex` without wrap (`ToggleButtonGroup.tsx:8`): too many options overflow the container. Buttons do not prevent label wrapping (see [Button.md](Button.md)).

## Gaps

1. G1: joined look on the group.
2. G2: square icon-only option.
3. G3: a two-column glyph (see [Icon.md](Icon.md)).
4. G4: a selection mark that does not rely on colour.
5. G5: a documented composition, with a story: three options, icon in the middle, never empty.

## Change list

1. Add `variant: 'spaced' | 'joined'` to `ToggleButtonGroup` (default `spaced`); the group's context gives the buttons their joined corners and dividers.
2. Add `iconOnly` to `ToggleButton`, or reuse the square recipe of `IconButton` (`iconButtonVariants`).
3. Add the story and keyboard test. No new component and no change to `MessageViewToggle`.
