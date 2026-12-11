# Base Component Contract 1.0

Status: **approved by the owner, 2026-12-08.** The owner ruled the seven open points (OD-1 to OD-7) the same day; the rulings are recorded in section 16 and applied throughout this text. It supersedes revision 0.9 (knowledge base `projects/design-system/donor-component-extraction-parent/base-component-contract`) for `@abmex/ui-v2` and, at cutover, for `@abmex/ui`. Revision 0.9 and its implementation (`packages/ui/src/primitives/foundation/contract.tsx`) stay in force for `@abmex/ui` v1, which is frozen until cutover.

Scope: every component in `@abmex/ui-v2`, and every `@abmex/ai` component through the parts it composes. Foundation code: `packages/ui-v2/src/contract/contract.tsx`.

Rulings this rests on:

- **D9** (2026-12-06, [`base-library.md`](base-library.md)): React Aria Components (RAC) is the base library; HeroUI is a replaceable styled layer.
- **D1** (2026-12-06, [`GOVERNANCE.md`](../governance/GOVERNANCE.md)): the Base Component Contract wording wins over `SPEC.md` for CF-06, CF-07 and CF-11. This revision is that wording on RAC.
- **Owner, 2026-12-07**: the contract is rewritten wholesale so that every base component wraps a RAC component.
- **Owner, 2026-12-08**: new code lives in `@abmex/ui-v2`; v1 is frozen; sizes in rem; the Composable Compound Components (CCC) rules stand and are refined for RAC; rulings OD-1 to OD-7 (section 16).

## 1. Purpose

An ABMEX component is a RAC component plus a small, fixed set of additions. RAC already supplies behaviour, accessibility, state, ids, focus management, internationalisation, render props, element replacement and context-based composition. The contract says what ABMEX adds on top, what it must never do, and how compounds pass RAC's contexts through their parts, so that every component is built the same way and a reader can predict any component's surface from its RAC counterpart.

The test of the contract: given a RAC component, a contributor can write the ABMEX component's props, parts, class names, manifest and tests from this document and the RAC type definitions alone, without a judgement call (CCC-6).

## 2. Sources checked (2026-12-08)

| Fact | Source |
|---|---|
| `className` and `style` accept a value or a function of render values plus `defaultClassName` / `defaultStyle`; `children` accepts a function plus `defaultChildren`; every RAC element carries `data-rac` | `react-aria-components@1.23.0` `dist/types/src/utils.d.ts` (`ClassNameOrFunction`, `StyleOrFunction`, `ChildrenOrFunction`, `useRenderProps`) and `dist/private/utils.mjs` |
| `render?: (domProps, renderValues) => ReactElement` replaces the DOM element; the replacement must be the expected element type, a single root, and must receive the props and ref | `utils.d.ts` `DOMRenderProps`; react-aria.adobe.com/customization ("DOM elements"), scraped 2026-12-08; Context7 `/websites/react-aria_adobe` (current docs; Context7 has no 1.23.0-pinned index) |
| `slot` prop selects a value from a slotted context; context values may be `{ slots: { [name]: props } }`; `DEFAULT_SLOT` serves children without a `slot`; `useContextProps` merges context props under local props (local wins, handlers chained, styles merged) | `utils.d.ts` `SlotProps`, `SlottedValue`, `useContextProps`; `utils.mjs` `useContextProps`; customization guide ("Slots", "Default slot", "useContextProps") |
| `Provider values={[[Context, value], …]}` nests contexts | `utils.d.ts` `Provider`; customization guide |
| `composeRenderProps(value, wrap)` extends a consumer's value-or-function | `exports/composeRenderProps.d.ts`; customization guide ("Extending render props") |
| RAC's default class is `react-aria-<ComponentName>` and is applied only when the consumer gives no `className` | react-aria.adobe.com/styling ("Class names"); `useRenderProps` returns `computedClassName ?? defaultClassName` |
| RAC Disclosure provides `ButtonContext` with `slots: { [DEFAULT_SLOT]: {}, trigger: buttonProps }`, an internal panel context and `DisclosureStateContext`, and emits `data-expanded`, `data-disabled`, `data-focus-visible-within` | `dist/private/Disclosure.mjs` |
| `filterDOMProps` passes every `data-*` prop to the element | `react-aria@3.54.0` `dist/private/utils/filterDOMProps.mjs` (`propRe = /^(data-.*)$/`) |
| State attributes (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`, `data-pending`, `data-selected`, `data-expanded`, `data-open`, `data-entering`, `data-exiting`, `data-invalid`, `data-orientation`, `data-placement` …) and component CSS variables such as `--trigger-width` | react-aria.adobe.com/styling ("States", "CSS variables", Tailwind state table), scraped 2026-12-08; per-component `*RenderProps` `@selector` tags |
| `Text` takes `elementType`; `Heading` takes `level` | `dist/types/src/Text.d.ts`, `Heading.d.ts` |
| Subpath imports `react-aria-components/<Name>` exist for every component, plus `/slots`, `/composeRenderProps`, `/useRenderProps`, `/I18nProvider` | `package.json` `exports["./*"]` and `dist/exports/` |
| `I18nProvider` and `RouterProvider` are re-exported by RAC | `dist/exports/index.mjs` |

## 3. What ABMEX adds to a RAC component

Exactly these, and nothing else without an amendment to this contract:

| # | Addition | Form |
|---|---|---|
| A1 | **Token styling.** Default classes built only from role tokens (`bg-primary`, `text-fg`, `rounded-base`, `duration-fast` …), sized in rem through Tailwind's spacing scale. Defined once per component as a `tailwind-variants` recipe (CF-09); a compound has one recipe with one slot per part. | `className` composed under the consumer's, section 7 |
| A2 | **Exported recipe.** The recipe is a public export named `<name>Variants` (`buttonVariants`, `disclosureVariants`), so the component's look can be put on any element (visual polymorphism, OD-1). | Runtime export beside the component |
| A3 | **Identity.** `data-slot="<component>"` / `data-slot="<component>-<part>"` (CF-02) and the class `abmex-<Component>` / `abmex-<Component>-<Part>` (OD-6) on every part. | Attribute and class, set by the system |
| A4 | **`unstyled`.** Removes ABMEX's default token classes. Behaviour, ARIA, `data-slot`, the `abmex-*` class, RAC's `data-*` and the theme's base-layer focus outline stay. | Boolean prop on the root |
| A5 | **ABMEX-owned props** where a component needs presentation axes RAC does not have (`variant`, `size`). | Plain props on the root |
| A6 | **Scoped defaults for ABMEX-owned props.** | `ComponentDefaultsProvider`, section 10 |
| A7 | **`slots` / `slotProps`** for parts a component renders by itself (OD-2). | Props keyed by part name, section 9 |
| A8 | **Named errors.** A part rendered outside its root throws `OrphanPartError` (`ABMEX_ORPHAN_PART`) in development and production (CF-15). | Compound's own context |
| A9 | **Dot-notation parts** (CF-05) and decorative parts RAC does not have (for example `Disclosure.Indicator`), which mirror RAC's state attributes rather than keep state. | `Root.Part` |
| A10 | **A manifest** per component (CF-01), validated against `specification/checks/manifest.schema.json`. | `<Name>.manifest.json` |

## 4. What ABMEX must not do

| # | Never | Why |
|---|---|---|
| N1 | Re-implement RAC behaviour: press, hover, focus, keyboard maps, typeahead, selection, overlays, dismissal, ids, ARIA wiring, form validation. | D9; RAC is the base. |
| N2 | Hide, rename or alias a RAC prop. Every prop of the wrapped RAC component is accepted under RAC's name with RAC's type and meaning. | Owner ruling 2026-12-08; OD-4. |
| N3 | Break RAC context composition: an ABMEX component that stands where RAC expects one of its own components must consume that component's RAC context (by wrapping the RAC component, or by `useContextProps`). | Owner ruling 2026-12-08; CCC-7. |
| N4 | Keep state RAC already keeps, or keep any state the consumer cannot control. | CF-13 as amended; one owner per state. |
| N5 | Put RAC props into `ComponentDefaultsProvider`, or ABMEX props into RAC contexts; pass `slots` / `slotProps` through a RAC context. | OD-2, OD-3; principle 6. |
| N6 | Emit RAC's default `react-aria-*` class names. ABMEX emits `abmex-*` in their place. | OD-6. |
| N7 | Write a raw colour, a `px` length, a duration or a z-index literal. | CF-10; rem ruling 2026-12-07. Ratchet rules `raw-colour-literal` and `px-length`, baseline 0 in `ui-v2`. |
| N8 | Import `@heroui/*`. | D9. Ratchet `heroui-import`, baseline 0 in `ui-v2`. |
| N9 | Read or write storage, call the network, or write to `document`. | OD-5; principle 7. |

## 5. Part model

- An **atom** wraps one RAC component and renders no other system component (CCC-1). Its root is that RAC component; its root element is its focusable element if it has one (CF-12). Example: `Button`.
- A **compound** renders at least one system component (CCC-2). Its root wraps the RAC component that owns the pattern's state and contexts. Example: `Disclosure`, whose `Trigger` is the ABMEX `Button`.
- **Kind is about composition, not about parts.** A component whose root and parts all wrap RAC components directly, and that renders no other system component, is an atom with parts (`Tabs`: `List`, `Tab`, `Panels`, `Panel`). The ref rule (section 11) follows the element, not the kind: a root ref reaches the root element, whatever it is.
- **Parts** are reached only by dot notation (CCC-5). A part gets its props directly from the consumer, who writes it.
- **Part names for composed components.** A part that composes a standalone ABMEX component takes the RAC slot's name when RAC routes it through a slot (`Dialog.Title` from `slot="title"`, `TextField.Description` from `slot="description"`, `Disclosure.Trigger` from `slot="trigger"`), and otherwise the component's name (`TextField.Label`, `TextField.Input`, `TextField.FieldError`).
- **RAC components with no element** (`DialogTrigger`, `TooltipTrigger`, `MenuTrigger`, `SubmenuTrigger`) are re-exported unchanged, under their RAC names, from the entry of the component they open (`@abmex/ui-v2/Dialog` exports `DialogTrigger`). They have no manifest, `data-slot` or class of their own, because they render no element; CF-05's "no flat exports" is about parts, and they are not parts.
- **Entry exports** (CF-05 as amended): the component and its recipe (`Disclosure`, `disclosureVariants`). Parts are never exported flat; part props types are exported as `<Name><Part>Props`.
- **Which RAC pieces become parts, and their names** (OD-7, CCC-6): a RAC subcomponent that only works inside one pattern becomes a dot part named by dropping the pattern's prefix (`DisclosurePanel` → `Disclosure.Panel`, `CalendarGrid` → `Calendar.Grid`). A RAC component that RAC reuses across patterns (`Button`, `Heading`, `Label`, `Input`, `Popover`, `ListBox` …) is a standalone ABMEX component, and a compound's part composes it. The spec prototype's `Content` is `Panel`; its `Body` is dropped.
- **`data-slot` and the `abmex-*` class.** Every part renders exactly one element carrying its `data-slot` and its class. When a system component is used as a part, the part's `data-slot` replaces the component's on that element, and the element carries both classes (`Disclosure.Trigger`: `data-slot="disclosure-trigger"`, classes `abmex-Button abmex-Disclosure-Trigger`). Both are set by the system; consumers do not set them.
- **`data-slot` is not RAC's `slot`.** RAC's `slot` prop names which value of a slotted context an element consumes (`<Button slot="trigger">`) and appears as a `slot` attribute. `data-slot` names the ABMEX part. The two never stand in for each other (CCC-8).

## 6. Compounds pass RAC context through parts

RAC's root of a pattern provides contexts; its children consume them. An ABMEX compound keeps that wiring intact:

1. The ABMEX root renders the RAC root with the consumer's RAC props, so the RAC root provides its contexts exactly as in plain RAC.
2. Each ABMEX part either wraps the RAC component that consumes the context (`Disclosure.Panel` wraps `DisclosurePanel`) or is an ABMEX component that wraps it (`Disclosure.Trigger` is the ABMEX `Button` with `slot="trigger"`, which wraps RAC `Button`, which consumes `ButtonContext`).
3. A decorative ABMEX part that needs state reads RAC's state context and mirrors it as RAC's attribute (`Disclosure.Indicator` reads `DisclosureStateContext` and sets `data-expanded`). It keeps no state of its own.
4. The compound's own context carries only presence (for the orphan error) and ABMEX-owned root props that parts share (`unstyled`). It never carries RAC state or behaviour (CCC-9).
5. Because ABMEX components consume RAC contexts, plain RAC composition keeps working: an ABMEX `Button` placed inside any RAC pattern that provides `ButtonContext` slots receives that slot's props, and a consumer may replace an ABMEX part with any element that consumes the same RAC context.

```mermaid
graph TD
  R["Disclosure (ABMEX root)"] --> RR["RAC Disclosure"]
  RR -- "ButtonContext slots.trigger" --> T["Disclosure.Trigger = ABMEX Button slot=trigger"]
  T --> TB["RAC Button (consumes ButtonContext)"]
  RR -- "panel context" --> P["Disclosure.Panel"] --> PP["RAC DisclosurePanel"]
  RR -- "DisclosureStateContext" --> I["Disclosure.Indicator (mirrors data-expanded)"]
  R -- "ABMEX scope: presence + unstyled" --> T
  R -- "ABMEX scope" --> P
  R -- "ABMEX scope" --> I
```

## 7. Styling

- **Surfaces.** `className` and `style` in RAC's forms: a value, or a function of the component's render values (plus `defaultClassName` / `defaultStyle`). Plain-string parts in RAC (for example `Heading`) take a string. `children` may be RAC's render function. Compounds have no `classNames` / `styles` maps: each part takes its own `className` and `style`, because the consumer writes every part. Internally rendered parts are styled through `slotProps` (section 9).
- **Composition.** ABMEX composes its defaults under the consumer's value with `composeRenderProps`, then merges with `tailwind-merge`: the consumer wins any recognised Tailwind conflict and keeps unrelated classes (revision 0.9 styling policy, unchanged). Inline styles from context and props are merged by RAC (`useContextProps`).
- **Class names (OD-6).** Every part carries `abmex-<Component>` on the root and `abmex-<Component>-<Part>` on a part, in RAC's PascalCase convention (`abmex-Button`, `abmex-Disclosure`, `abmex-Disclosure-Panel`). They replace RAC's `react-aria-*` names, which are never emitted. They are always present: with `unstyled`, with a consumer `className` string or function, and when the consumer's function ignores `defaultClassName`. They carry no styles of their own; they are stable hooks for the consumer's CSS and tests, beside `data-slot`. The hyphen form, rather than BEM's `__` / `--`, mirrors the dot notation (`Disclosure.Panel` → `abmex-Disclosure-Panel`) and RAC's own naming, and needs no escaping; `--` stays free for CSS custom properties and modifiers are RAC's `data-*` attributes, so BEM would add a second state vocabulary.
- **Recipes (OD-1).** Each component exports its `tailwind-variants` recipe as `<name>Variants`. `buttonVariants({ variant: 'outline' })` returns the token classes of an outline Button, so `<a className={buttonVariants({ variant: 'outline' })}>` looks like a Button and behaves like a link. This is how ABMEX offers visual polymorphism on any element, as HeroUI v3 does; a compound's recipe returns one function per part (`disclosureVariants().panel()`). A recipe never carries behaviour and never carries the `abmex-*` identity class, which belongs only to the component.
- **Cascade layer.** Defaults are Tailwind utilities (cascade layer `utilities`). Consumer CSS that is not a Tailwind utility must sit in a later layer or be unlayered to win. Themes stay attribute-scoped in `@abmex/themes` (CF-31).
- **Tokens and units.** Role tokens only, through the Tailwind theme file (`--color-*`, `--radius-base`, `duration-*`, `opacity-*`, `z-layer-*`). Lengths come from Tailwind's spacing scale or rem; `px` is a ratchet violation in `ui-v2`.
- **`unstyled`** (D1). On a compound's root it reaches every part. A part that is itself a system component keeps that component's own `unstyled` prop. `ui-v2` ships no stylesheet of its own, so CF-06's import-level reading also holds: every component renders and works with no CSS at all.
- **Packaging (phase A work, not a contract question).** A consumer's Tailwind build scans `@abmex/ui-v2`'s `dist` (`@source`) and imports the `@abmex/themes` Tailwind theme file. A precompiled stylesheet for consumers without a Tailwind compiler, as v1 ships, is phase A packaging.

## 8. State attributes

`aria-*` is the semantic truth; RAC's `data-*` attributes are the styling mirror (CF-08). ABMEX adds none of its own except `data-slot`, and a decorative part that mirrors state uses RAC's attribute name for it (`data-expanded`). Style with Tailwind's `data-*:` variants (`data-hovered:bg-surface-2`); ABMEX does not depend on the `tailwindcss-react-aria-components` plugin.

*Amended by owner ruling 2026-12-10:* recipes use the plugin's unprefixed variants (`hover:bg-surface-2`, `selected:`, `orientation-vertical:`) through the React Aria layer of `@abmex/themes` (`react-aria.tailwind.css`), which a ui-v2 consumer's Tailwind build imports after the Tailwind theme file. A decorative part that mirrors state also sets RAC's `data-rac` marker, so the variants Tailwind shares (`hover:`, `disabled:`, `expanded:` …) read the attribute.

## 9. Element, look and part replacement

Each kind of replacement has exactly one mechanism (principle 6), RAC's wherever RAC has one. Ruled 2026-12-08 (OD-1, OD-2).

| Need | Mechanism |
|---|---|
| Replace the DOM element of a root or part with another of the same type (router link, motion element) | **RAC `render`**, with RAC's rules: same element type, one root, pass props and ref through. ABMEX's `data-slot` and classes arrive in `domProps`. `render` is not polymorphism: RAC requires the expected element type. |
| Give a different element the component's look | **The exported recipe** (`buttonVariants()`), section 7. |
| Choose the element of a structural component with no RAC behaviour | **`as`**, only on such components (`Text`, the layout containers). It keeps the component's styling and never adds behaviour. |
| Choose between element types RAC supports for a RAC-wrapped component | The RAC prop for it (`level` on `Heading`). |
| Replace or configure a part the consumer writes (every dot part) | Composition: write a different element in its place that consumes the same RAC context; configure it through its own props. |
| Replace or configure a part the component renders by itself, which the consumer cannot reach | **`slots.<part>`** (a component that receives the merged props) and **`slotProps.<part>`** (an object, or a function of the component's render state returning one). |
| Route props to one of several same-type children inside a pattern | **RAC `slot` + slotted context** (`ButtonContext` `slots`). |

`slotProps` merge (OD-2, the MUI model): the part's props from `slotProps` win over the component's own props for that part, except `className`, which is merged with the component's classes (consumer wins Tailwind conflicts), and `style`, which is merged property by property (consumer wins). Foundation helper: `mergeSlotProps(own, slotProps?.part, state)`. `slots` and `slotProps` are never passed through RAC contexts: RAC reserves the `slots` key in every context value (`SlottedValue<T> { slots?: Record<string | symbol, T> }`).

`as` is withdrawn from RAC-wrapped components, and with it the revision 0.7 rule on `as` plus `slots.root`.

## 10. Defaults provider

`ComponentDefaultsProvider` supplies defaults for **ABMEX-owned props only** (`variant`, `size`, `unstyled`). Providers nest; an inner provider overrides the outer one key by key; an instance prop wins over both; an instance prop passed as `undefined` keeps the default. RAC props are defaulted with RAC's own contexts (`ButtonContext.Provider`, `Provider values`), where local props win by RAC's `mergeProps`. The two mechanisms never hold the same key. A component renders fully with neither (CF-27). Ruled 2026-12-08 (OD-3).

## 11. Refs

React 19 passes `ref` as a prop; ABMEX passes it to the RAC component, which attaches it to its element (CF-12, unchanged). An atom's ref reaches its focusable element (`Button` → `HTMLButtonElement`); a compound root's ref reaches its wrapper (`Disclosure` → `HTMLDivElement`); each part's ref reaches its own element (`Disclosure.Trigger` → `HTMLButtonElement`). `focus()` is called on the focusable part, never redirected from the root.

## 12. State, events, collections

Ruled 2026-12-08 (OD-4). For RAC-wrapped components this amends CF-13, CF-14, CF-24 and CF-28 and the styleguide's naming rules; components with no RAC counterpart and ABMEX-owned props keep the styleguide's naming.

- **Controlled and uncontrolled.** RAC's props, names and signatures, unchanged: `isExpanded` / `defaultExpanded` / `onExpandedChange(isExpanded)`, `selectedKeys` / `defaultSelectedKeys` / `onSelectionChange`, `value` / `defaultValue` / `onChange` where RAC uses those. Boolean props keep RAC's `is` prefix (`isDisabled`). The veto path is controlled mode: the consumer receives the change and does not apply it.
- **CF-13 as amended.** No `details { reason, nativeEvent, cancel() }` argument and no wrapper-gated commit on RAC-wrapped components; the triple is RAC's; vetoing is controlled mode.
- **CF-24 as amended.** No manifest reason enum for RAC-wrapped components; RAC's state hooks (`react-stately`) are the state machine, and the manifest's `states` block may describe them with `declared: false` and a note.
- **CF-28 as amended.** No per-part `eventOrder` declaration for RAC-wrapped components. Order is RAC's: a handler from a context runs, then the local one; both always run. ABMEX adds no event wrapper.
- **CF-14 as amended.** No `use<Name>` / `<Name>.RootProvider` for RAC-wrapped components: controlled props drive state from outside, and RAC's state contexts let any descendant read it.
- **Events.** RAC's (`onPress`, `onHoverChange`, `onAction` …).
- **Collections.** RAC's collection API unchanged: `items` plus a render function as `children`, `id` on items, `dependencies`, `Collection`, sections. Items and sections are dot parts that wrap RAC's (`ListBox.Item` wraps `ListBoxItem`). No ABMEX `options` array prop.

## 13. Persistence, accessibility, internationalisation, errors

- **Persistence** (ruled 2026-12-08, OD-5). A component never reads or writes storage. Persistence is a separate hook over a component's controlled props that takes the storage as an argument and has an in-memory default, in `src/hooks/` of the package that needs it, or in `@abmex/ai`. The revision 0.9 failure, versioning, migration and synchronisation policy applies to that hook unchanged.
- **Accessibility floor.** RAC supplies roles, names, keyboard maps and focus management; ABMEX must not override a role or an `aria-*` value RAC sets (N1). ABMEX's obligations: visible focus in styled and unstyled modes (the theme's base layer draws the focus outline on `:focus-visible`; ABMEX never removes it), role-token contrast pairs, targets of at least 24 by 24 CSS pixels at every `size`, every default text replaceable by a prop or children, and per component a keyboard test of its ARIA Authoring Practices pattern including Tab out (CF-16, styleguide section 5). An automated axe scan per story stays a requirement; it is not yet a check (ENFORCEMENT priority 2).
- **Internationalisation and routing.** Locale and direction come from RAC's `I18nProvider`; RAC's localized strings are used where RAC has them; ABMEX's own default strings are props. Client-side routing uses RAC's `RouterProvider` and `href` on RAC link-capable components, or `render` with the router's link. ABMEX ships no provider of its own for either. Logical properties only (CF-30).
- **Errors.** `OrphanPartError` (`name` `OrphanPartError`, `code` `ABMEX_ORPHAN_PART`, `component`, `part`), thrown by every non-root part outside its root, listed in the manifest's `errors`. RAC alone fails silently (an orphan `Button slot="trigger"` simply has no trigger behaviour) or cryptically (an orphan `DisclosurePanel` throws on a `null` context).

## 14. The foundation and the first two components

| File | What it is |
|---|---|
| `src/contract/contract.tsx` | `cn`; `composeClassName` (the `abmex-*` class, then the consumer's value-or-function over ABMEX defaults, `unstyled`); `mergeClassName`; `mergeSlotProps`; `ComponentDefaultsProvider` + `useDefaults`; `OrphanPartError`; `createCompoundContext` |
| `src/components/Button/` | Atom on RAC `Button`: `variant`, `size`, `unstyled`; every RAC prop passed through; exports `buttonVariants` |
| `src/components/Disclosure/` | Compound on RAC `Disclosure`: `Heading`, `Trigger` (ABMEX `Button`, slot `trigger`), `Panel`, `Indicator`; exports `disclosureVariants` |
| `src/contract/manifests.test.ts` | Every manifest passes the spec schema, matches its folder, and states composition truthfully |

What the first two components prove: RAC props pass through untouched; RAC's `className` and `style` functions work with ABMEX defaults underneath and the consumer winning conflicts; the `abmex-*` class is always present and `react-aria-*` never; `unstyled` leaves identity, state attributes and consumer classes across every part of a compound; an ABMEX atom consumes a RAC slotted context, and an ABMEX compound gets its trigger wiring, ids, `aria-controls` and hiding from RAC with no ABMEX behaviour code; RAC `render` keeps identity and classes; the recipe styles a non-Button element; refs; keyboard Tab in, Enter, Space, Tab out; orphan parts throw; nothing needs a provider; defaults nest with instance precedence. Each later component adds its own row of proof in its manifest's `coverage`.

## 15. Composable Compound Components, refined for RAC

CCC-1 to CCC-6 stand. These refinements make them deterministic on RAC; CCC-7 to CCC-9 are new.

| # | Rule (refined wording) | Fails when | Check |
|---|---|---|---|
| CCC-1 | An atom renders no other **system** component. RAC components are the engine, not system components: an atom may import the RAC component it wraps. | an atom file imports a system component | `manifests.test.ts`: an atom's manifest `composes` is empty and its source imports no sibling component folder |
| CCC-2 | A compound is a composition of system components and the RAC pattern root that provides their contexts; it never reaches past composition to re-implement behaviour a RAC context supplies. | a compound hand-wires `aria-*`, ids, key handlers or state that its RAC root provides | review against N1; manifest `composes` checked against imports |
| CCC-3 | Acyclicity replaces rank. RAC components are leaves outside the system graph. | a composition cycle exists | planned dependency-cruiser rule (ENFORCEMENT priority 3) |
| CCC-4 | No `Base*`, no `extends`, no variant-as-subtype, no rank folder. `contract/` is the name of the shared code's folder and is not a rank. | any of those appear | ratchet `rank-directory`, `base-prefix-export` |
| CCC-5 | Parts by dot notation only. A RAC component that RAC reuses in a named slot of a pattern is exposed as that pattern's dot part, preset to the slot (`Disclosure.Trigger` is `Button slot="trigger"`), so the part has its identity and its orphan check. | a part is exported flat, or a pattern's slot is documented as "write `<Button slot>`" with no part | CF-05 test per component |
| CCC-6 | Placement determinism on RAC: one ABMEX component per RAC pattern; a RAC subcomponent usable only inside one pattern becomes that pattern's dot part named without the pattern prefix; a RAC component RAC reuses across patterns is a standalone ABMEX component, and compounds compose it. A part that composes a standalone component is named after the RAC slot when RAC routes it through one, otherwise after the component (lead call, 2026-12-08). An existing v1 component whose job a RAC component already does is not rebuilt: v1 ButtonGroup and SegmentedControl map to ToggleButtonGroup (or Toolbar), principle 6. | a human must decide whether a RAC piece is a part or a component, or what it is called | review; the RAC export list is the checklist |
| CCC-7 | **Context fidelity.** A system part that stands in a RAC context consumes that context (wraps the RAC component or calls `useContextProps`), so RAC's wiring reaches it and a consumer can swap it for any other consumer of the same context. | a part receives its behaviour from ABMEX props or ABMEX context instead of the RAC context | per-component test: the part works inside the plain RAC pattern |
| CCC-8 | **Two names, two jobs.** `data-slot` and the `abmex-*` class are ABMEX part identity; RAC's `slot` is context routing; neither substitutes for the other, and the system sets the identity. | identity is used to route props, or `slot` to style or select | review; CF-02 test |
| CCC-9 | **The compound's own context is thin.** It carries presence and ABMEX-owned root props only; RAC state and behaviour travel only in RAC's contexts. | a compound context carries state, handlers or ARIA values | review |

### Append for the knowledge base note `concept/Composable Compound Components`

Approved with the contract on 2026-12-08; to be appended (not overwritten) by the lead. Text:

> ## Refinement on React Aria Components (owner-approved 2026-12-08)
>
> - [decision] RAC components are the engine, not system components. They sit outside the composition graph as leaves: an atom may wrap one, and acyclicity (CCC-3) is about system components only. (provenance: `docs/decisions/base-component-contract-1.0.md`, section 15)
> - [decision] Placement on RAC (CCC-6): one ABMEX component per RAC pattern. A RAC subcomponent usable only inside one pattern becomes that pattern's dot part, named without the pattern prefix (`DisclosurePanel` → `Disclosure.Panel`). A RAC component RAC reuses across patterns (`Button`, `Heading`, `Label`, `Input`, `Popover`, `ListBox`) is a standalone ABMEX component that compounds compose.
> - [constraint] CCC-7 context fidelity: a system part that stands in a RAC context consumes that context, so RAC's wiring reaches it and any other consumer of the same context can replace it.
> - [constraint] CCC-8: `data-slot` and the `abmex-*` class are ABMEX part identity; RAC's `slot` is context routing. Neither substitutes for the other.
> - [constraint] CCC-9: a compound's own context carries presence and ABMEX-owned root props only; RAC state and behaviour travel only in RAC's contexts.
> - [fact] Proof: `@abmex/ui-v2` `Disclosure.Trigger` is the ABMEX `Button` with `slot="trigger"`; RAC's `ButtonContext` gives it the expanded-state wiring, so `Disclosure` is a compound with no behaviour code of its own (PR #34, 2026-12-08).

## 16. Owner rulings, 2026-12-08

| # | Question | Ruling |
|---|---|---|
| OD-1 | Element replacement and polymorphism | RAC `render` for same-element swaps; it is not polymorphism, because RAC requires the expected element type. Visual polymorphism through the exported recipes (`buttonVariants()`) and the `abmex-*` classes, usable on any element (HeroUI v3 model). `as` only on structural components with no RAC behaviour (`Text`, layout containers). |
| OD-2 | `slots` / `slotProps` | Only for parts a component renders by itself that consumers cannot reach. A `slotProps` value is an object or a function of render state; `slotProps.<part>` wins except `className` and `style`, which merge (MUI model). Dot parts get props directly. Never passed through RAC contexts. |
| OD-3 | Defaults | `ComponentDefaultsProvider` holds ABMEX-only props; RAC props are defaulted through RAC contexts. |
| OD-4 | State and events | RAC state and event names and signatures unchanged; veto by controlling state. CF-13, CF-14, CF-24, CF-28 and the styleguide naming are amended accordingly (section 12). |
| OD-5 | Persistence | Never inside a component; a hook over controlled props, storage injected, in-memory default. |
| OD-6 | Class names | RAC's `react-aria-*` defaults are replaced with `abmex-*` (`abmex-Button`, `abmex-Disclosure`, `abmex-Disclosure-Panel`), emitted on every part beside `data-slot`. Never `react-aria-*`. Hyphen form chosen over BEM (section 7). |
| OD-7 | Part names | A RAC subcomponent's part is the RAC name minus the pattern prefix (`Disclosure.Panel`); `Body` dropped. |

## 17. Rules table

Each rule's check and its state. "Test" means a vitest file in `packages/ui-v2` run by `pnpm check`.

| ID | Rule | Source | Check | State |
|---|---|---|---|---|
| BCC-01 | Wraps a RAC component where RAC has one | D9, owner 2026-12-07 | manifest `engine.library` is `react-aria-components@…`; review | manifest field; no automated cross-check against RAC's export list yet |
| BCC-02 | Every RAC prop accepted unchanged (N2) | OD-4 | `<Name>Props extends` the RAC props type; tests pass RAC props through | type-level and test, per component |
| BCC-03 | No re-implemented RAC behaviour (N1) | D9 | review; tests show behaviour coming from RAC context | review |
| BCC-04 | Parts consume RAC contexts (N3, CCC-7) | owner 2026-12-08 | test: part works inside the plain RAC pattern | test |
| BCC-05 | `data-slot` on every part; union equals manifest parts | CF-02 | test | test |
| BCC-06 | Dot parts only; entry exports the component, its recipe, and RAC's element-less trigger if it has one | CF-05 as amended, CCC-5 | test | test |
| BCC-07 | Renders with no provider | CF-27 | test | test |
| BCC-08 | Styling surfaces are RAC's `className` / `style` forms; consumer wins conflicts | CF-07 as amended | test | test |
| BCC-09 | `unstyled` removes ABMEX token classes only and reaches every part | D1, CF-06 as amended | test | test |
| BCC-10 | `abmex-*` class on every part, always; never `react-aria-*` (N6) | OD-6 | test | test |
| BCC-11 | Tokens only; no raw colour, no `px`, no HeroUI | CF-10, rem ruling, D9 | ratchet `raw-colour-literal`, `px-length`, `heroui-import` at 0 for `ui-v2` | gate |
| BCC-12 | Same-element replacement by RAC `render`; `as` only on structural non-RAC components | OD-1 | test (`render` keeps identity and classes) | test; "no `as` on RAC-wrapped components" is review |
| BCC-13 | Recipe exported as `<name>Variants` and usable on any element | OD-1 | test | test |
| BCC-14 | `slots` / `slotProps` only for internally rendered parts, MUI merge | OD-2 | `mergeSlotProps` unit test; component tests where used | test |
| BCC-15 | Defaults provider holds ABMEX-owned props only (N5) | OD-3 | `ComponentDefaults` types each entry as `<Name>OwnProps` | type-level |
| BCC-16 | Refs reach the documented element | CF-12 | test | test |
| BCC-17 | RAC state props, controlled veto, RAC events | OD-4 | test | test |
| BCC-18 | Orphan part throws `OrphanPartError` | CF-15 | test | test |
| BCC-19 | Keyboard map per APG pattern, including Tab out | CF-16 | test with `@testing-library/user-event` | test |
| BCC-20 | Axe clean styled and unstyled | CF-16 | none yet | not enforced (ENFORCEMENT priority 2) |
| BCC-21 | Manifest valid, truthful about kind and composition | CF-01, CCC-1, CCC-2 | `manifests.test.ts` | test |
| BCC-22 | Story per option with controls, plus two compositions | CF-18, principle 8 | none yet (story index count is phase A) | not enforced |
| BCC-23 | Server render equals hydrated | CF-25 | spec check exists for the prototype only | not enforced for `ui-v2` |
| BCC-24 | No storage, network or document writes in a component (N9) | OD-5, principle 7 | review | review |

## 18. Changes from revision 0.9 and D1, in one place

- `as`: withdrawn from RAC-wrapped components; kept on structural components with no RAC behaviour (OD-1). The revision 0.7 `as` plus `slots.root` rule and v1's `PrimitiveComponent` polymorphic types do not carry over.
- Added: exported recipes and `abmex-*` classes (OD-1, OD-6).
- Narrowed: `slots` / `slotProps` only for internally rendered parts, with the MUI merge (OD-2); `classNames` / `styles` maps removed in favour of each part's own `className` / `style`.
- Narrowed: `ComponentDefaultsProvider` holds ABMEX-owned props only (OD-3).
- Replaced for RAC-wrapped components: consumer-first cancellable events (revision 0.6) and CF-13 `details` by RAC's events and controlled-mode veto (OD-4).
- Moved: persistence from components to hooks (OD-5).
- Kept unchanged: additive-only extension, working replaceable defaults, token authority, instance independence, the revision 0.9 styling precedence (consumer wins within a channel), the persistence failure policy (now for the hook), the TypeScript-plus-manifest authoring model, and ABMEX's ownership of conformance for its own components only.
