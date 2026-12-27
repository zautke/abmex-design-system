# Styleguide

How a component in the system is placed, named, shaped, styled, made accessible, tested and documented. Proposed 2026-12-03. Where a rule comes from a ruled document, the source is given in brackets; `CF-nn` is a feature of [`specification/SPEC.md`](../../specification/SPEC.md), which holds the full contract and worked code. Three spec rows are under decision D1 in [GOVERNANCE.md](GOVERNANCE.md) and are marked.

The existing code does not follow all of this yet. [ENFORCEMENT.md](ENFORCEMENT.md) says which rules are checked and which existing violations are counted as debt. New code follows the styleguide from the first commit.

## 1. Placement

Answer these in order. Each has one answer; if it does not, file a rules defect.

**Which package?**

1. It is a token, a theme, a font, an animation or the theme controller, and has no React in it: `@abmex/themes`.
2. Its exported names or default text use the AI lexicon (model, provider, token usage, tool call, prompt, MCP, streaming, conversation and so on), or it needs a model, a transport or persistence to be useful: `@abmex/ai`. This covers the AI components **and the AI primitives** (StreamingCursor, model badge, token glyphs). Split it first: the generic shell goes to `ui-v2`, the AI wiring to `ai`. [CF-20, CF-21]
3. Everything else, the general base and primitive UI components, generic glyphs and generic hooks: `@abmex/ui-v2`. `@abmex/ui` (v1) is frozen; nothing new goes there.

A generic part that an AI component needs but `@abmex/ui-v2` lacks is added to `@abmex/ui-v2` (folder, story, test, manifest, export) and imported; it is never inlined privately in `@abmex/ai`. `@abmex/ui-v2` never imports `@abmex/ai`. (Owner rule 2026-12-21; kb `protocols/design-system/protocol-abmex-package-placement-ai-in-abmex-ai-general-ui-in-abmex-ui-v2-owner-2026-12-21`.)

**Which folder?** One folder per root component, named exactly as the component, directly under `src/components/`:

```
packages/ui/src/components/CodeBlock/
  CodeBlock.tsx            root and parts
  CodeBlock.manifest.json  kind, parts, options, states, tokens, lifecycle
  CodeBlock.test.tsx
  CodeBlock.stories.tsx
  index.ts                 the single runtime export
```

- No grouping folders. Not by rank (`primitives`, `core`), and not by the screen of one app (`chat`, `settings`, `status`). A reader finds a component by its name. [CF-04]
- Hooks that are public on their own go in `src/hooks/`, one file per hook. Pure helpers go in `src/utils/`. In `@abmex/ui-v2`, one folder per hook: `src/hooks/<hookName>/index.ts` (the export, re-exported through one aggregate file `src/hooks/<group>.ts` that `src/index.ts` re-exports) and `<hookName>.stories.tsx` titled `ABMEX/UI-v2/Hooks/<hookName>`; React Aria hooks keep their React Aria names (OD-4).
- Each component is importable as `@abmex/ui/<Name>`. [CF-32]

**Atom or compound?** If it renders any other component of the system, it is a compound. Otherwise it is an atom. A wrapper around one engine (HeroUI) component with no system component inside is an atom. Nothing else is recorded about its "level". [CCC-1, CCC-2]

## 2. Naming

| Thing | Rule | Example |
|---|---|---|
| Component | PascalCase noun for what it is, never where it is used or who uses it | `SideSheet`, not `SettingsHost`; `AdapterProvider`, not `MerlynUIProvider` |
| Part | `Root.Part`, PascalCase noun | `CodeBlock.Header`, `Tabs.Panel` |
| Part attribute | `data-slot="<component>"` on the root, `data-slot="<component>-<part>"` on parts, kebab-case | `data-slot="code-block-header"` |
| Variant prop values | lowercase words | `variant="outline"`, `size="sm"` |
| Boolean props | plain adjective with no `is` or `has` prefix, matching the HTML attribute where one exists | `disabled`, `readOnly`, `loading` |
| State props | the triple `value`, `defaultValue`, `onValueChange` with the state's own noun | `open`, `defaultOpen`, `onOpenChange` |
| Event callbacks | `on<Event>`; an action a control performs is `onAction` | `onCopy`, `onAction` |
| Hooks | `use<Thing>` | `useAnnounce` |
| Props type | `<Name>Props`, `<Name><Part>Props` | `CodeBlockHeaderProps` |
| Files | match the export they hold | `CodeBlock.tsx` |

Components that wrap a React Aria component keep React Aria's prop names and signatures unchanged (`isDisabled`, `isExpanded`, `onExpandedChange`); the rules above apply to ABMEX-owned props and to components with no React Aria counterpart (Base Component Contract 1.0, OD-4).

Forbidden in any name: `Base`, `Abstract`, `Core`, `Primitive`, `Generic`, `Common`, a rank word, a consumer's or product's name, and `light`/`dark` in a token name. [CCC-4, principle 7]

## 3. Component shape

**Compounds expose parts by dot notation only.** The root is the single runtime export; parts hang off it. Parts are never exported flat beside the root. [CF-05]

```tsx
export const CodeBlock = Object.assign(Root, { Header, Title, Actions, Content });
```

**A variant is a prop value, never another component.** `MessageViewToggle` as a hardcoded `SegmentedControl`, or seven `*LayoutContainer` aliases for seven regions, are the pattern to avoid: one component, one prop. A component whose props form a union that switches it between two different renderings is two components; split it. [CCC-4]

**A part outside its root throws a named error** with a code, in development and production. [CF-15]

**State is controllable.** Every piece of state can be owned by the consumer (controlled), left to the component (uncontrolled with a default), and observed. No state exists that the consumer cannot see. [CF-13]

**No required provider in `ui`.** Every component renders completely with nothing around it. Providers only supply defaults. [CF-27]

**No persistence, network or global side effects in `ui`.** A component does not read or write `localStorage`, call `fetch`, or write to `document.documentElement`. It takes values and callbacks. A hook that persists takes the storage as an argument and has an in-memory default. [principle 7; Base Component Contract 9]

**Refs.** Every part forwards its ref to its own element. An atom's root is its focusable element; a compound's root is its wrapper. [CF-12]

**Element choice, part replacement and unstyled mode** follow the [Base Component Contract 1.0](../decisions/base-component-contract-1.0.md) section 9 (owner, 2026-12-08) in `@abmex/ui-v2`: RAC `render` for same-element swaps, exported recipes for a component's look on another element, `as` only on structural components with no RAC behaviour, `slots` / `slotProps` only for internally rendered parts, `unstyled` on the root. `@abmex/ui` v1 keeps revision 0.9 until cutover. Nothing uses `asChild`.

**Ids** come from `useId` or the engine, never hand-written, so server and client output match. [CF-25]

## 4. Styling

1. **Semantic tokens only.** No literal colour, size in pixels, shadow, duration, easing or z-index in a component. Allowed literals: `0`, `transparent`, `currentColor`, `inherit`, and percentages for layout. [CF-10]
2. **Semantic utilities, not palette utilities.** `bg-surface`, `text-fg-muted`, `border-border`. Never `bg-slate-800`, `text-[#c1c497]` or `text-[11px]`. An arbitrary value in square brackets is a sign that a token is missing; add the token.
3. **Which token layer.** Components use role tokens (second token layer). A component token (third token layer, such as `--color-code-block-bg`) is created only when a consumer needs to restyle that one surface independently, and it must alias a role token. See [TOKENS.md](TOKENS.md).
4. **Style state through attributes.** `aria-*` is the truth about state; `data-*` mirrors it for CSS. Use the engine's vocabulary (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`, `data-selected`, `data-invalid`, `data-expanded`). Do not invent a synonym. In `@abmex/ui-v2` recipes, write the state as the unprefixed variant of the React Aria layer (`hover:`, `pressed:`, `selected:`, `focus-visible:`, `orientation-vertical:`, `placement-top:`; owner ruling 2026-12-10), not as `data-*:` or a render-prop class. `data-[…]:` remains only for an attribute the plugin has no variant for (`data-[position=top]:` on Sheet, `data-completed:`). A part that mirrors RAC state onto its own element also sets `data-rac`, so `hover:`, `disabled:` and the other names Tailwind shares match the attribute, not the native pseudo-class. Where the plugin's variant order would change which of two states wins, the recipe keeps the old winner with a `not-<state>:` guard; a consumer overriding that class repeats the same variant chain. [CF-08]
5. **Variants are defined once at the root** and reach parts through context. Parts do not take variant props. [CF-09]
6. **Consumer classes win.** `className` merges last. No bespoke `headerClassName`-style props; parts are addressed through the parts API. [CF-07, D1]
7. **Logical properties.** `ps-4`, `me-2`, `inset-inline-start`, never left and right, so right-to-left works. [CF-30]
8. **No global selectors.** Components do not depend on global classes (`.icon-btn-32`, `.splash-*`) or element selectors. Theme CSS is scoped by attribute inside a cascade layer. [CF-31]
9. **Text is never smaller than 11px.** If the text does not fit, change the layout.
10. **Motion uses motion tokens and respects reduced motion.** Every animation is behind `motion-safe:` or uses a duration token that collapses under `prefers-reduced-motion`. Enter and exit are driven by `data-entering` and `data-exiting`: `entering:animate-in exiting:animate-out` with tw-animate-css steps (`fade-in`, `zoom-in-90`, `slide-in-from-top-1`), timed by `animation-duration-<name>` and `ease-<name>` from the motion tokens. [CF-22]
11. **Focus is always visible.** Never remove an outline without replacing it. Focus rings use the focus token.
12. **Stacking uses the stacking-layer tokens (`layer-*`).** No bare `z-50`.
13. **Targets are at least 24 by 24 CSS pixels**, and controls that appear on hover are also reachable by focus and visible on touch devices.

**Default fonts** (owner ruling 2026-12-24, org-wide; kb `protocols/design-system/protocol-org-default-fonts`). All three are the variable versions.

| Role | Family |
|---|---|
| Sans | Rethink Sans |
| Serif | Newsreader |
| Mono | Victor Mono |

A component names the role (`font-sans`, `font-serif`, `font-mono`), never the family. `@abmex/themes` ships all three.

**Mono text is 0.75rem** (12px; owner ruling 2026-12-26). `font-mono`, `code`, `kbd`, `samp` and `pre` get it from the theme when no size is set, so a component adds a size only for the smaller step (`text-2xs`, 11px, in dense rows). Victor Mono has tall small letters: at 12px it stands level with 14px body text (0.46rem against 0.43rem). Body and content text is 14px: "Text sizes" in [TOKENS.md](TOKENS.md#text-sizes). Code in a heading is 0.8em of the heading.

**Never pure white** (owner ruling 2026-12-24, org-wide; kb `protocols/design-system/protocol-never-pure-white`). No theme, component or story uses `#fff`, `#ffffff`, `white` or a translucent version of it, for a ground, text, icon, border or shadow. Use a white with a slight offset, such as `#fefefe` or `#f9f9f7`. The theme generator fails a family that holds pure white; `cev`, which predates the rule, is the one recorded exception.

Visual rules that belong to one family (for Phosphor: one high-chroma signal colour, hairlines instead of shadows, no pill buttons) live in that family's design document, [`packages/ui/DESIGN.md`](../../packages/ui/DESIGN.md), and are enforced by the family's tokens, not by component code. A component must look right in every family, so it never assumes a family.

## 5. Accessibility floor

Every component meets WCAG 2.2 level AA. Concretely:

- **Keyboard.** Everything a pointer can do, the keyboard can do. The keyboard map follows the matching pattern in the ARIA Authoring Practices Guide. Tab always moves focus out of a component; a component that uses Tab for something else (indenting in an editor) documents the escape key and never traps Shift+Tab.
- **Names.** Every control has an accessible name. `aria-label` goes only on elements with a role that supports naming; on a bare `div` it does nothing.
- **Announcements.** A state change the user cannot see at the focus point is announced: copy succeeded or failed, a save finished, an error appeared, a mode changed. Use the system's announcer once it exists (see `INTAKE.md`) and never a silent visual-only confirmation.
- **Dialogs and drawers** move focus in on open, contain it while open, return it on close, and close on Escape only when focus is inside.
- **Structure.** Valid HTML: list items inside lists, one `h1` owner decided by the consumer, tab lists with tabs and panels wired by `aria-controls`.
- **Colour.** Contrast is guaranteed by the token generator; a component that only uses role tokens in their intended pairs inherits it. Never signal by colour alone.
- **Text.** No hardcoded user-visible strings without a prop to replace them. Default copy is English and overridable.
- **Automated scan.** Every story passes an axe scan, styled and unstyled. Passing the scan is the floor and does not replace the keyboard test. [CF-16]

## 6. Tests and stories

A component is not done without:

1. **Unit tests** over the whole public surface: every prop, every state transition, controlled and uncontrolled, every callback. [CF-18]
2. **Keyboard tests** for its interaction pattern, including that Tab leaves it.
3. **An accessibility scan** per story.
4. **A story per option** with controls, plus the two compositions from principle 8.
5. **A no-provider render test** and a **server-render equals hydrated** test. [CF-27, CF-25]
6. For anything visual, a browser check in both modes of each family before release, as the release protocol requires.

Tests select by role and accessible name first, then by `data-slot`; never by class name or DOM position. A test file's presence is not a result: reports say what ran and what passed.

## 7. Documentation

- The **manifest** is written before the component and is the source for reference docs. [CF-01, CF-19]
- Each component's doc has: what it is for, when not to use it, anatomy (parts), props, states, keyboard map, tokens it uses, the two compositions, and **instructions for agents** (what to do and what never to do when using or changing it).
- Docs describe the current state. History goes in the changelog; plans go in issues.
- Code comments state constraints the code cannot show (why a listener is on the container, why a value must not change), not what the next line does.
- Diagrams are Mermaid.

## 8. Writing in the interface

- Sentence case everywhere: "Copy code", not "Copy Code".
- Buttons are verbs that say what happens: "Delete conversation", not "OK".
- Errors say what happened and what the user can do next, in that order, with no blame and no codes unless the code helps support.
- Confirmation of a destructive action names the thing: "Delete "Notes"?".
- Status text is the state, not a sentence about it: "Saving…", "Saved", "Not saved. Retrying".
- No exclamation marks, no "please", no "successfully".
- Numbers carry units; durations and sizes are humanised ("2 min", "4.3 MB").

## 9. Dependencies

- `@heroui/*` is imported only by `@abmex/ui`. [CF-03]
- A new runtime or peer dependency is a class 2 change. The proposal states its size, licence and why the engine or the platform does not cover it.
- Heavy dependencies (syntax highlighters, diagram renderers, math, sandboxes) are loaded lazily and live behind their own subpath so that importing one component never pulls them in.
- Peer ranges track the versions consumers actually use and are widened in the same release a consumer needs it.
- A dependency nothing imports is removed.

## 10. Checklist for a pull request

- [ ] Change class stated; proposal linked for class 2 and above
- [ ] Placement follows section 1 with no judgement call (or a rules defect is filed)
- [ ] Parts by dot notation; no flat part exports; no new variant-as-component
- [ ] Tokens only; no arbitrary values; no palette utilities
- [ ] Keyboard map tested; Tab leaves; state changes announced
- [ ] Renders with no provider; no storage, network or document writes
- [ ] Manifest, tests, stories and docs updated
- [ ] Storybook step done: stories tested, live site deployed and verified, receipt committed ([GOVERNANCE.md](GOVERNANCE.md#the-storybook-step))
- [ ] `pnpm check` green, including the governance ratchet
- [ ] Nothing published was removed or renamed without a deprecation
