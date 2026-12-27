# PromptComposer

**State 2: extend.** Package `@abmex/ai`. Source of truth: the design system (production uses the v1 version). Gaps: 5.

## Purpose

The chat input: text, attachments, send and stop.

## Consumer use

merlyn-otel's composer. The consumer owns the text, drafts, and the decision to refuse images.

## Required props and behaviour

Controlled text; send and stop; placeholder; files through a callback; toolbar slots; prompt history through callbacks. Exist. In addition: keyboard focus can leave the field, arrow keys move the caret in a text of several lines, and an input method editor can use Enter.

## Responsiveness (container width)

At 320 px the field takes the full width, the toolbar stays on one line, slots may not push send or stop out. The field grows to 7.5rem, then scrolls. Other widths: the same.

## Accessibility

Named field and buttons, replaceable names, no keyboard trap. When the field becomes disabled during streaming, focus is not lost to the page.

## Content font

Field text and placeholder: `text-sm`.

## Audit

`packages/ai/src/components/PromptComposer/PromptComposer.tsx` and `../InputBarKeyboardHandler/InputBarKeyboardHandler.tsx`

- Field is `text-sm` (`PromptComposer.tsx:181`).
- Tab and Shift+Tab are always swallowed (`InputBarKeyboardHandler.tsx:51-55`): a keyboard trap (WCAG 2.1.2). Known for v1 (`docs/governance/INTAKE.md`, step 0, gap F1) and carried into `@abmex/ai`.
- Enter does not check `isComposing` (`:49`, `:58`, `:85-90`): confirming a composed character sends the prompt. `useReadlineKeys` does check it.
- Up and Down are always swallowed (`:105-119`), also without a history, so the caret cannot change line.
- The names "Chat input" (`PromptComposer.tsx:192`), "Send message" and "Stop generation" are fixed.
- The field is disabled while streaming (`:191`), which drops focus. merlyn-otel catches it with its own wrapper (`src/otel/chat/Panel.tsx:28-30`).

### Responsiveness findings

No fixed width; field `w-full`; no query. The leading slot (`:199`) has no `min-w-0` wrapper, so wide toolbar content can push the send button out at 320 px.

## Gaps

1. G1: keyboard trap on Tab. 2. G2: Enter during composition. 3. G3: Up and Down without a history or inside the text. 4. G4: fixed names. 5. G5: focus lost when the field is disabled, and the leading slot at narrow widths.

## Change list

1. Let Tab through unless `onTab` is given; never take Shift+Tab. Class 0 repair.
2. Return early while composing. Class 0 repair.
3. Call the history only from the first or last line, and only when a history callback exists; otherwise leave the key alone.
4. `labels?: { input, send, stop }`, English defaults.
5. Use `readOnly` with `aria-disabled` while streaming, or move focus to Stop only when the field had it; wrap the leading slot in `min-w-0 flex-1`.

G1 to G3 change behaviour that production has too. The consumer's owner approves behaviour that differs from production; tell the consumer before the release.
