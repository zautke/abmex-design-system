# Base Component Contract 1.0

Status: **proposed, 2026-12-08, awaiting owner approval.** This is a class 3 change (`GOVERNANCE.md`, "Classes of change"). Nothing here is policy until the owner rules; until then revision 0.9 (knowledge base `projects/design-system/donor-component-extraction-parent/base-component-contract`, implemented in `packages/ui/src/primitives/foundation/contract.tsx`) stays in force for `@abmex/ui` v1, which is frozen.

Scope: every component in `@abmex/ui-v2` (and, at cutover, `@abmex/ui`), and every `@abmex/ai` component through the parts it composes. Proof: `packages/ui-v2/src/contract/contract.tsx`, `Button` and `Disclosure` (section 14).

Rulings this rests on:

- **D9** (2026-12-06, [`base-library.md`](base-library.md)): React Aria Components (RAC) is the base library; HeroUI is a replaceable styled layer.
- **D1** (2026-12-06, [`GOVERNANCE.md`](../governance/GOVERNANCE.md)): the Base Component Contract wording wins over `SPEC.md` for CF-06, CF-07 and CF-11 (`as`, `unstyled`, `slots`, `slotProps`, `ComponentDefaultsProvider`).
- **Owner, 2026-12-07**: the contract is rewritten wholesale so that every base component wraps a RAC component.
- **Owner, 2026-12-08**: new code lives in `@abmex/ui-v2`; v1 is frozen; sizes in rem; the Composable Compound Components (CCC) rules stand and are refined where RAC's model needs explicit wording.

Every place where this text departs from revision 0.9 or from D1 is marked **Owner decision needed** and collected, with options and a recommendation, in section 16.

## 1. Purpose

An ABMEX component is a RAC component plus a small, fixed set of additions. RAC already supplies behaviour, accessibility, state, ids, focus management, internationalisation, render props, element replacement and context-based composition. The contract says what ABMEX adds on top, what it must never do, and how compounds pass RAC's contexts through their parts, so that every component is built the same way and a reader can predict any component's surface from its RAC counterpart.

The test of the contract: given a RAC component, a contributor can write the ABMEX component's props, parts, manifest and tests from this document and the RAC type definitions alone, without a judgement call (CCC-6).

## 2. Sources checked (2026-12-08)

| Fact | Source |
|---|---|
| `className` and `style` accept a value or a function of render values plus `defaultClassName` / `defaultStyle`; `children` accepts a function plus `defaultChildren`; every RAC element carries `data-rac` | `react-aria-components@1.23.0` `dist/types/src/utils.d.ts` (`ClassNameOrFunction`, `StyleOrFunction`, `ChildrenOrFunction`, `useRenderProps`) and `dist/private/utils.mjs` |
| `render?: (domProps, renderValues) => ReactElement` replaces the DOM element; the replacement must be the expected element type, a single root, and must receive the props and ref | `utils.d.ts` `DOMRenderProps`; react-aria.adobe.com/customization ("DOM elements"), scraped 2026-12-08; Context7 `/websites/react-aria_adobe` (current docs; Context7 has no 1.23.0-pinned index) |
| `slot` prop selects a value from a slotted context; context values may be `{ slots: { [name]: props } }`; `DEFAULT_SLOT` serves children without a `slot`; `useContextProps` merges context props under local props (local wins, handlers chained, styles merged) | `utils.d.ts` `SlotProps`, `SlottedValue`, `useContextProps`; `utils.mjs` `useContextProps`; customization guide ("Slots", "Default slot", "useContextProps") |
| `Provider values={[[Context, value], …]}` nests contexts | `utils.d.ts` `Provider`; customization guide |
| `composeRenderProps(value, wrap)` extends a consumer's value-or-function | `exports/composeRenderProps.d.ts`; customization guide ("Extending render props") |
| RAC Disclosure provides `ButtonContext` with `slots: { [DEFAULT_SLOT]: {}, trigger: buttonProps }`, an internal panel context and `DisclosureStateContext`, and emits `data-expanded`, `data-disabled`, `data-focus-visible-within` | `dist/private/Disclosure.mjs` |
| `filterDOMProps` passes every `data-*` prop to the element | `react-aria@3.54.0` `dist/private/utils/filterDOMProps.mjs` (`propRe = /^(data-.*)$/`) |
| State attributes (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`, `data-pending`, `data-selected`, `data-expanded`, `data-open`, `data-entering`, `data-exiting`, `data-invalid`, `data-orientation`, `data-placement` …) and the `--trigger-width` style of CSS variables | react-aria.adobe.com/styling ("States", "CSS variables", Tailwind state table), scraped 2026-12-08; per-component `*RenderProps` `@selector` tags in the type definitions |
| Subpath imports `react-aria-components/<Name>` exist for every component, plus `/slots`, `/composeRenderProps`, `/useRenderProps`, `/I18nProvider` | `package.json` `exports["./*"]` and `dist/exports/` |
| `I18nProvider` and `RouterProvider` are re-exported by RAC | `dist/exports/index.mjs` |

## 3. What ABMEX adds to a RAC component

Exactly these, and nothing else without an amendment to this contract:

| # | Addition | Form |
|---|---|---|
| A1 | **Token styling.** Default classes built only from role tokens (`bg-primary`, `text-fg`, `rounded-base`, `duration-fast` …), sized in rem through Tailwind's spacing scale. Variants and sizes are defined once per component with a `tailwind-variants` recipe (CF-09); compounds use one recipe with one slot per part. | `className` composed under the consumer's, section 7 |
| A2 | **Part identity.** `data-slot="<component>"` on the root and `data-slot="<component>-<part>"` on each part (CF-02). | Attribute, set by the system |
| A3 | **`unstyled`.** Removes ABMEX's default classes. Behaviour, ARIA, `data-slot`, RAC's `data-*` and the theme's base-layer focus outline stay. | Boolean prop on the root |
| A4 | **ABMEX-owned props** where a component needs presentation axes RAC does not have (`variant`, `size`). | Plain props on the root |
| A5 | **Scoped defaults for ABMEX-owned props.** | `ComponentDefaultsProvider`, section 10 |
| A6 | **Named errors.** A part rendered outside its root throws `OrphanPartError` (`ABMEX_ORPHAN_PART`) in development and production (CF-15). | Compound's own context |
| A7 | **Dot-notation parts** (CF-05) and decorative parts RAC does not have (for example `Disclosure.Indicator`), which mirror RAC's state attributes rather than keep state. | `Root.Part` |
| A8 | **A manifest** per component (CF-01), validated against `specification/checks/manifest.schema.json`. | `<Name>.manifest.json` |

## 4. What ABMEX must not do

| # | Never | Why |
|---|---|---|
| N1 | Re-implement RAC behaviour: press, hover, focus, keyboard maps, typeahead, selection, overlays, dismissal, ids, ARIA wiring, form validation. | D9; RAC is the base. Re-implementation is the failure mode the contract exists to stop. |
| N2 | Hide, rename or alias a RAC prop. Every prop of the wrapped RAC component is accepted under RAC's name with RAC's type and meaning. | Owner ruling 2026-12-08. Consumers can read RAC's documentation for any ABMEX component. |
| N3 | Break RAC context composition: an ABMEX component that stands where RAC expects one of its own components must consume that component's RAC context (by wrapping the RAC component, or by `useContextProps`). | Owner ruling 2026-12-08; CCC-7. |
| N4 | Keep state RAC already keeps, or keep any state the consumer cannot control. | CF-13; one owner per state. |
| N5 | Put RAC props into `ComponentDefaultsProvider`, or ABMEX props into RAC contexts. | Principle 6: one mechanism per key (section 10). |
| N6 | Emit RAC's default `react-aria-*` class names. Parts are styled and selected by `data-slot` and RAC's `data-*` only. | One styling hook per part; RAC's classes are global names that any page stylesheet (for example the vendored React Aria starter kit in Storybook) can match. **Owner decision needed: OD-6.** |
| N7 | Write a raw colour, a `px` length, a duration or a z-index literal. | CF-10; rem ruling 2026-12-07. Enforced by the ratchet rules `raw-colour-literal` and `px-length` (baseline 0 in `ui-v2`). |
| N8 | Import `@heroui/*`. | D9: HeroUI is not used in `ui-v2`. Ratchet `heroui-import` covers `ui-v2` at 0. |

## 5. Part model

- An **atom** wraps one RAC component and renders no other system component (CCC-1). Its root is that RAC component; its root element is its focusable element if it has one (CF-12). Example: `Button`.
- A **compound** renders at least one system component (CCC-2). Its root wraps the RAC component that owns the pattern's state and contexts. Example: `Disclosure`, whose `Trigger` is the ABMEX `Button`.
- **Parts** are reached only by dot notation (CCC-5). The entry exports the compound and nothing else at run time; part props types are exported as `<Name><Part>Props`.
- **Which RAC pieces become parts, and what they are called**, follows CCC-6 as refined in section 15: a RAC subcomponent that only works inside one pattern becomes a dot part named by dropping the pattern's prefix (`DisclosurePanel` becomes `Disclosure.Panel`, `CalendarGrid` becomes `Calendar.Grid`); a RAC component that RAC itself reuses across patterns (`Button`, `Heading`, `Label`, `Input`, `Popover`, `ListBox` …) is a standalone ABMEX component, and a compound's part composes it. **Owner decision needed: OD-7** (renames the prototype's `Content` to `Panel` and drops `Body`).
- **`data-slot`.** Every part renders exactly one element carrying its `data-slot`. When a system component is used as a part, the part's value replaces the component's own on that element (`Disclosure.Trigger` renders the ABMEX `Button` with `data-slot="disclosure-trigger"`). `data-slot` is set by the system; consumers do not set it.
- **`data-slot` is not RAC's `slot`.** RAC's `slot` prop names which value of a slotted context an element consumes (`<Button slot="trigger">`) and appears as a `slot` attribute. `data-slot` names the ABMEX part. The two never stand in for each other (CCC-8).

## 6. Compounds pass RAC context through parts

RAC's root of a pattern provides contexts; its children consume them. An ABMEX compound keeps that wiring intact:

1. The ABMEX root renders the RAC root with the consumer's RAC props, so the RAC root provides its contexts exactly as in plain RAC.
2. Each ABMEX part either wraps the RAC component that consumes the context (`Disclosure.Panel` wraps `DisclosurePanel`) or is an ABMEX component that wraps it (`Disclosure.Trigger` is the ABMEX `Button` with `slot="trigger"`, which wraps RAC `Button`, which consumes `ButtonContext`).
3. A decorative ABMEX part that needs state reads RAC's state context and mirrors it as RAC's attribute (`Disclosure.Indicator` reads `DisclosureStateContext` and sets `data-expanded`). It keeps no state of its own.
4. The compound's own context carries only presence (for the orphan error) and ABMEX-owned root props that parts share (`unstyled`). It never carries RAC state or behaviour.
5. Because ABMEX components consume RAC contexts, plain RAC composition keeps working: an ABMEX `Button` placed inside any RAC pattern that provides `ButtonContext` slots receives that slot's props (test: `Button.test.tsx`, "consumes RAC ButtonContext slots"), and a consumer may replace an ABMEX part with any element that consumes the same RAC context.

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

- **Surfaces.** `className` and `style` in RAC's forms: a value, or a function of the component's render values (plus `defaultClassName` / `defaultStyle`). Plain-string parts in RAC (for example `Heading`) take a string. `children` may be RAC's render function. There are no `classNames` / `styles` maps on compounds: each part takes its own `className` and `style`, because the consumer writes every part. Maps by part name exist only inside `slotProps` (section 9).
- **Composition.** ABMEX composes its defaults under the consumer's value with `composeRenderProps`, then merges classes with `tailwind-merge`, so the consumer wins any recognised Tailwind conflict and keeps unrelated classes (revision 0.9 styling policy, unchanged). Inline styles from context and props are merged by RAC (`useContextProps`).
- **Cascade layer.** Defaults are Tailwind utilities (cascade layer `utilities`). Consumer CSS that is not a Tailwind utility must sit in a later layer or be unlayered to win. Themes stay attribute-scoped in `@abmex/themes` (CF-31).
- **Tokens and units.** Role tokens only, through the Tailwind theme file (`--color-*`, `--radius-base`, `duration-*`, `opacity-*`, `z-layer-*`). Lengths come from Tailwind's spacing scale or rem; `px` is a ratchet violation in `ui-v2`.
- **`unstyled`** (D1, kept). On a compound's root it reaches every part. A part that is itself a system component keeps that component's own `unstyled` prop. Because `ui-v2` ships no stylesheet of its own, CF-06's import-level reading also holds: every component renders and works with no CSS at all.
- **Packaging (open for phase A, not a contract question).** `ui-v2` ships no CSS. A consumer's Tailwind build must scan `@abmex/ui-v2`'s `dist` (`@source`) and import the `@abmex/themes` Tailwind theme file; a precompiled stylesheet for consumers without a Tailwind compiler, as v1 ships, is phase A packaging work.

## 8. State attributes

`aria-*` is the semantic truth; RAC's `data-*` attributes are the styling mirror (CF-08). ABMEX adds none of its own except `data-slot`, and a decorative part that mirrors state uses RAC's attribute name for it (`data-expanded`). Style with Tailwind's `data-*:` variants (`data-hovered:bg-surface-2`); ABMEX does not depend on the `tailwindcss-react-aria-components` plugin.

## 9. Element and part replacement

This section resolves the conflict between D1 (`as`, `slots`, `slotProps`) and RAC (`render`, `slot`, contexts). Principle 6 ("one of each") decides it: each kind of replacement has exactly one mechanism, and it is RAC's wherever RAC has one.

| Need | Mechanism in 1.0 | D1 / rev 0.9 had |
|---|---|---|
| Replace the DOM element of a root or a part (router link, motion element, a pre-styled element of the same type) | **RAC `render`**, with RAC's rules: same element type, one root, pass props and ref through. ABMEX's `data-slot` and classes arrive in `domProps`. | `as` and `slots.root` |
| Choose between several valid element types (heading level, text element) | The RAC prop that exists for it (`level` on `Heading`, `elementType` on `Text`) | `as` |
| Replace a part the consumer writes (every dot part) | **Composition**: write a different element in its place that consumes the same RAC context (or the part with `render`) | `slots.<part>` |
| Configure a part the consumer writes | That part's own props | `slotProps.<part>` |
| Replace or configure a part the component renders by itself, which the consumer does not write (a default value display, a default icon inside a convenience component) | **`slots.<part>` / `slotProps.<part>`** (D1 names kept), keyed by part name | `slots`, `slotProps` |
| Route props to one of several same-type children inside a pattern | **RAC `slot` + slotted context** (`ButtonContext` `slots`) | none |

Consequences, each **Owner decision needed**:

- **OD-1: `as` is withdrawn in `ui-v2`.** RAC requires the replacement to be the expected element type, so an `as` that changes the element would break RAC's behaviour and ARIA, and an `as` that cannot change it does nothing `render` does not already do. Changing semantics means choosing another component (`Link`, not `Button`). Components with no RAC counterpart implement `render` with RAC's signature, so there is still one mechanism. The revision 0.7 rule on `as` plus `slots.root` falls away with it.
- **OD-2: `slots` / `slotProps` are scoped** to parts the component renders itself. They never travel through RAC contexts: RAC reserves the `slots` key in every context value (`SlottedValue<T> { slots?: Record<string | symbol, T> }`), so a `slots` prop supplied through a context would be read by RAC as a slot map. No component in the proof renders a part by itself, so the proof contains no `slots` code; the first one (likely `Select`'s default value or `ComboBox`) brings the foundation helper.

## 10. Defaults provider

`ComponentDefaultsProvider` (D1 name kept) supplies defaults for **ABMEX-owned props only** (`variant`, `size`, `unstyled`). Providers nest; an inner provider overrides the outer one key by key; an instance prop wins over both; an instance prop passed as `undefined` keeps the default. RAC props are defaulted with RAC's own contexts (`ButtonContext.Provider`, `Provider values`), where local props win by RAC's `mergeProps`. The two mechanisms never hold the same key (N5). A component renders fully with neither (CF-27). **Owner decision needed: OD-3.**

## 11. Refs

React 19 passes `ref` as a prop; ABMEX passes it to the RAC component, which attaches it to its element (CF-12, unchanged). An atom's ref reaches its focusable element (`Button` → `HTMLButtonElement`); a compound root's ref reaches its wrapper (`Disclosure` → `HTMLDivElement`); each part's ref reaches its own element (`Disclosure.Trigger` → `HTMLButtonElement`). `focus()` is called on the focusable part, never redirected from the root.

## 12. State, events, collections

- **Controlled and uncontrolled.** RAC's props, names and signatures, unchanged: `isExpanded` / `defaultExpanded` / `onExpandedChange(isExpanded)`, `selectedKeys` / `defaultSelectedKeys` / `onSelectionChange`, `value` / `defaultValue` / `onChange` where RAC uses those. The veto path is controlled mode: the consumer receives the change and does not apply it (test: `Disclosure.test.tsx`, "controlled"). **Owner decision needed: OD-4** (this amends CF-13's `details { reason, cancel() }`, CF-24's reason enum and CF-28's per-part `eventOrder` for RAC-wrapped components, the styleguide's boolean naming without `is` and its `value`/`defaultValue`/`onValueChange` triple, and revision 0.6's consumer-first cancellable events).
- **Events.** RAC's events (`onPress`, `onHoverChange`, `onAction` …). Order is RAC's: a handler from a context runs, then the local one; both always run. ABMEX adds no event wrapper. CF-14's `RootProvider` is not needed for RAC-wrapped components: controlled props drive state from outside, and RAC's state contexts let any descendant read it.
- **Collections.** RAC's collection API unchanged: `items` plus a render function as `children`, `id` on items, `dependencies`, `Collection`, sections. Items and sections are dot parts that wrap RAC's (`ListBox.Item` wraps `ListBoxItem`). No ABMEX `options` array prop. Not exercised by the proof.

## 13. Persistence, accessibility, internationalisation, errors

- **Persistence.** A base component never reads or writes storage. Persistence is a separate hook over a component's controlled props that takes the storage as an argument and has an in-memory default (styleguide section 3), living in `src/hooks/` of the package that needs it, or in `@abmex/ai`. The revision 0.9 failure and versioning policy applies to that hook unchanged. **Owner decision needed: OD-5** (revision 0.9 principle 9 had stateful components support persistence themselves).
- **Accessibility floor.** RAC supplies roles, names, keyboard maps and focus management; ABMEX must not override a role or an `aria-*` value RAC sets (N1). ABMEX's obligations: visible focus in styled and unstyled modes (the theme's base layer draws the focus outline on `:focus-visible`; ABMEX never removes it), role-token contrast pairs, targets of at least 24 by 24 CSS pixels at every `size`, every default text replaceable by a prop or children, and per component a keyboard test of its ARIA Authoring Practices pattern including Tab out (CF-16, styleguide section 5). An automated axe scan per story stays a requirement; it is not yet a check (ENFORCEMENT priority 2).
- **Internationalisation and routing.** Locale and direction come from RAC's `I18nProvider`; RAC's localized strings are used where RAC has them; ABMEX's own default strings are props. Client-side routing uses RAC's `RouterProvider` and `href` on RAC link-capable components, or `render` with the router's link. ABMEX ships no provider of its own for either. Logical properties only (CF-30).
- **Errors.** `OrphanPartError` (`name` `OrphanPartError`, `code` `ABMEX_ORPHAN_PART`, `component`, `part`), thrown by every non-root part outside its root, listed in the manifest's `errors`. RAC alone fails silently (an orphan `Button slot="trigger"` simply has no trigger behaviour) or cryptically (an orphan `DisclosurePanel` throws on a `null` context).

## 14. The proof in `packages/ui-v2`

| File | What it is |
|---|---|
| `src/contract/contract.tsx` | `cn`, `composeClassName` (consumer's value-or-function over ABMEX defaults, `unstyled`, no RAC default class), `mergeClassName`, `ComponentDefaultsProvider` + `useDefaults`, `OrphanPartError`, `createCompoundContext` |
| `src/components/Button/` | Atom on RAC `Button`: `variant`, `size`, `unstyled`; every RAC prop passed through |
| `src/components/Disclosure/` | Compound on RAC `Disclosure`: `Heading`, `Trigger` (ABMEX `Button`, slot `trigger`), `Panel`, `Indicator` |
| `src/contract/manifests.test.ts` | Every manifest passes the spec schema, matches its folder, and states composition truthfully |
| `*.stories.tsx` | `ABMEX/UI-v2/Button` (6 stories) and `ABMEX/UI-v2/Disclosure` (5 stories, including a second composition with state owned outside) |

**What it proves.** RAC props pass through untouched (`isDisabled`, `isPending`, `onPress`, `isExpanded`, `onExpandedChange`, `level`, `render`, `slot`); RAC's `className` and `style` functions work with ABMEX defaults underneath and the consumer winning conflicts; `unstyled` leaves `data-slot`, state attributes and consumer classes and removes everything else, across every part of a compound; an ABMEX atom consumes a RAC slotted context, so a RAC pattern uses it as a part, and an ABMEX compound gets its trigger wiring, ids, `aria-controls` and hiding from RAC with no ABMEX behaviour code; RAC `render` keeps `data-slot` and classes; refs reach the right elements; keyboard Tab in, Enter, Space, Tab out; orphan parts throw the named error; nothing needs a provider; `ComponentDefaultsProvider` nests with instance precedence; the governance ratchet holds `ui-v2` at zero for raw colour, HeroUI imports, small text and `px` (negative test: adding `2px` to a `ui-v2` source fails the ratchet). Storybook builds both groups; the Disclosure composition was exercised in a browser by click and keyboard with a clean console (headless isolated Chrome against a static build, 2026-12-08; not the owner's Chrome, not a release run).

**What it does not prove.** Collections, overlays, form fields (CF-26, CF-29), `slots` / `slotProps` (no internally rendered part yet), a component with no RAC counterpart, server render equals hydrated (CF-25 not re-run for `ui-v2`; RAC still sets `hidden="until-found"` after hydration), motion (CF-22), automated axe scans, visual regression, bundle budgets (CF-32 size limit), `@abmex/ai` composing `ui-v2`, and publishing. `Disclosure.Heading` wraps RAC `Heading` directly until an ABMEX `Heading` exists; then it composes that, by CCC-7.

## 15. Composable Compound Components, refined for RAC

CCC-1 to CCC-6 stand. These refinements make them deterministic on RAC; CCC-7 to CCC-9 are new.

| # | Rule (refined wording) | Fails when | Check |
|---|---|---|---|
| CCC-1 | An atom renders no other **system** component. RAC components are the engine, not system components: an atom may import the RAC component it wraps. | an atom file imports a system component | `manifests.test.ts`: an atom's manifest `composes` is empty and its source imports no sibling component folder |
| CCC-2 | A compound is a composition of system components and the RAC pattern root that provides their contexts; it never reaches past composition to re-implement behaviour a RAC context supplies. | a compound hand-wires `aria-*`, ids, key handlers or state that its RAC root provides | review against N1; manifest `composes` lists every system component used, checked against imports |
| CCC-3 | Acyclicity replaces rank. RAC components are leaves outside the system graph. | a composition cycle exists | planned dependency-cruiser rule (ENFORCEMENT priority 3) |
| CCC-4 | No `Base*`, no `extends`, no variant-as-subtype, no rank folder. `contract/` is the name of the shared code's folder and is not a rank. | any of those appear | ratchet `rank-directory`, `base-prefix-export` |
| CCC-5 | Parts by dot notation only. A RAC component that RAC reuses in a named slot of a pattern is exposed as that pattern's dot part, preset to the slot (`Disclosure.Trigger` is `Button slot="trigger"`), so the part has its identity and its orphan check. | a part is exported flat, or a pattern's slot is documented as "write `<Button slot>`" with no part | CF-05 test per component |
| CCC-6 | Placement determinism on RAC: one ABMEX component per RAC pattern; a RAC subcomponent usable only inside one pattern becomes that pattern's dot part named without the pattern prefix; a RAC component RAC reuses across patterns is a standalone ABMEX component, and compounds compose it. | a human must decide whether a RAC piece is a part or a component, or what it is called | review; the RAC export list is the checklist |
| CCC-7 | **Context fidelity.** A system part that stands in a RAC context consumes that context (wraps the RAC component or calls `useContextProps`), so RAC's wiring reaches it and a consumer can swap it for any other consumer of the same context. | a part receives its behaviour from ABMEX props or ABMEX context instead of the RAC context | per-component test: the part works inside the plain RAC pattern (Button: `ButtonContext` slot test) |
| CCC-8 | **Two names, two jobs.** `data-slot` is ABMEX part identity; RAC's `slot` is context routing; neither substitutes for the other, and the system sets `data-slot`. | `data-slot` is used to route props, or `slot` to style or select | review; CF-02 test |
| CCC-9 | **The compound's own context is thin.** It carries presence and ABMEX-owned root props only; RAC state and behaviour travel only in RAC's contexts. | a compound context carries state, handlers or ARIA values | review |

### Proposed append for the knowledge base note `concept/Composable Compound Components`

To be appended (not overwritten) once the owner approves. Text:

> ## Refinement on React Aria Components (proposed 2026-12-08, pending owner approval)
>
> - [decision] RAC components are the engine, not system components. They sit outside the composition graph as leaves: an atom may wrap one, and acyclicity (CCC-3) is about system components only. (provenance: `docs/decisions/base-component-contract-1.0.md`, section 15)
> - [decision] Placement on RAC (CCC-6): one ABMEX component per RAC pattern. A RAC subcomponent usable only inside one pattern becomes that pattern's dot part, named without the pattern prefix (`DisclosurePanel` → `Disclosure.Panel`). A RAC component RAC reuses across patterns (`Button`, `Heading`, `Label`, `Input`, `Popover`, `ListBox`) is a standalone ABMEX component that compounds compose.
> - [constraint] CCC-7 context fidelity: a system part that stands in a RAC context consumes that context, so RAC's wiring reaches it and any other consumer of the same context can replace it.
> - [constraint] CCC-8: `data-slot` is ABMEX part identity; RAC's `slot` is context routing. Neither substitutes for the other.
> - [constraint] CCC-9: a compound's own context carries presence and ABMEX-owned root props only; RAC state and behaviour travel only in RAC's contexts.
> - [fact] Proof: `@abmex/ui-v2` `Disclosure.Trigger` is the ABMEX `Button` with `slot="trigger"`; RAC's `ButtonContext` gives it the expanded state wiring, so `Disclosure` is a compound with no behaviour code of its own (PR #34, 2026-12-08).

## 16. Owner decisions needed

| # | Question | Options | Recommendation |
|---|---|---|---|
| OD-1 | Element replacement: D1's `as` or RAC's `render`? | **A.** `render` (RAC's signature and rules) everywhere; element-type choice only through the RAC prop made for it (`level`, `elementType`); `as` withdrawn in `ui-v2`. **B.** `render` on RAC-wrapped components, `as` kept on components with no RAC counterpart (two mechanisms, disjoint scopes). **C.** `as` on every component, mapped onto `render`. | **A.** RAC requires the same element type, so `as` on a RAC component can change nothing; C is a synonym (principle 6); B splits one concept across two props. v1 keeps `as` until cutover; removing it then is part of the one breaking release. |
| OD-2 | Part replacement and configuration: D1's `slots` / `slotProps` alongside RAC's `slot` and contexts | **A.** Dot parts are replaced by composition and configured by their own props; `slots` / `slotProps` kept only for parts a component renders by itself; never sent through RAC contexts. **B.** `slots` / `slotProps` on every component as D1 reads. **C.** Withdraw both; every internally rendered part must become a dot part. | **A.** B duplicates composition for every dot part; C removes working drop-in defaults (principle 8). RAC reserves the `slots` key in context values, so these props must stay out of contexts in any option. |
| OD-3 | Defaults: `ComponentDefaultsProvider` and RAC contexts | **A.** Provider for ABMEX-owned props only; RAC props through RAC contexts. **B.** One mechanism: ABMEX props carried in RAC contexts. **C.** Provider for all props. | **A.** B fails inside compounds, because a RAC root re-provides its contexts to its children (RAC `Disclosure` provides `ButtonContext`), so outer defaults never reach parts; C gives two mechanisms the same keys. |
| OD-4 | State and event API on RAC-wrapped components | **A.** RAC names and signatures verbatim; veto by controlled mode; RAC's event order; amend CF-13, CF-24 (reason enum), CF-28 (`eventOrder`), CF-14 (`RootProvider`), styleguide section 2 naming and revision 0.6 consumer-first cancellation for RAC-wrapped components. **B.** ABMEX aliases (`disabled` for `isDisabled`, `onValueChange(value, details)`). **C.** Wrap RAC callbacks to add `details { reason, cancel() }`. | **A.** B breaks "never hide or alias a RAC prop" and gives every prop two names; C re-implements RAC's state commit, and `reason` would mostly be `'unknown'`. Non-RAC components keep the styleguide's naming. |
| OD-5 | Persistence | **A.** Never in a base component; a hook over the controlled props, storage passed in, in-memory default. **B.** A `persist` option on each stateful component (revision 0.9 principle 9). | **A.** Keeps `ui` free of storage (principle 7, styleguide section 3) and gives one persistence implementation for all components. |
| OD-6 | RAC's default `react-aria-*` classes | **A.** Never emitted; style by `data-slot` and `data-*`. **B.** Kept alongside ABMEX classes. | **A.** One hook per part; global class names are matched by unrelated stylesheets (the vendored starter kit styles `.react-aria-Button` in Storybook). Consumers who want RAC's class can still read `defaultClassName` in a `className` function. |
| OD-7 | Part names for RAC subcomponents, and the prototype's extra part | **A.** Deterministic naming (RAC name without the pattern prefix): the prototype's `Content` becomes `Panel`; HeroUI's `Body` is dropped (no RAC counterpart, no present use; it returns if motion needs an inner element). **B.** Keep the prototype's `Heading`, `Trigger`, `Content`, `Body`, `Indicator`. | **A.** The rule decides every future name without a judgement call (CCC-6); B ties ABMEX names to HeroUI's anatomy, which D9 made replaceable. |

## 17. Rules table

Each rule's check and its state. "Test" means a vitest file in `packages/ui-v2` run by `pnpm check`.

| ID | Rule | Source | Check | State |
|---|---|---|---|---|
| BCC-01 | Wraps a RAC component where RAC has one | D9, owner 2026-12-07 | manifest `engine.library` is `react-aria-components@…`; review | manifest field exists; no automated cross-check against RAC's export list yet |
| BCC-02 | Every RAC prop accepted unchanged (N2) | owner 2026-12-08 | `ButtonProps extends RACButtonProps`; tests pass RAC props through | test (Button, Disclosure); type-level, per component |
| BCC-03 | No re-implemented RAC behaviour (N1) | D9 | review; tests show behaviour coming from RAC context | review |
| BCC-04 | Parts consume RAC contexts (N3, CCC-7) | owner 2026-12-08 | test: part works inside the plain RAC pattern | test (Button) |
| BCC-05 | `data-slot` on every part; union equals manifest parts | CF-02 | test | test (Button, Disclosure) |
| BCC-06 | Dot parts only; one runtime export per entry | CF-05, CCC-5 | test | test (Disclosure) |
| BCC-07 | Renders with no provider | CF-27 | test | test (Button, Disclosure) |
| BCC-08 | Styling surfaces are RAC's `className` / `style` forms; consumer wins conflicts | CF-07 amended | test | test (Button) |
| BCC-09 | `unstyled` removes ABMEX classes only and reaches every part | D1, CF-06 amended | test | test (Button, Disclosure) |
| BCC-10 | No RAC default class (N6) | OD-6 | test (`unstyled` element has an empty class) | test |
| BCC-11 | Tokens only; no raw colour, no `px`, no HeroUI | CF-10, rem ruling, D9 | ratchet `raw-colour-literal`, `px-length`, `heroui-import` at 0 for `ui-v2` | gate |
| BCC-12 | Element replacement by RAC `render` only | OD-1 | test (`render` keeps `data-slot`, classes) | test (Button); "no `as` prop" not yet a check |
| BCC-13 | Defaults provider holds ABMEX-owned props only (N5) | OD-3 | `ComponentDefaults` types each entry as `<Name>OwnProps` | type-level |
| BCC-14 | Refs reach the documented element | CF-12 | test | test (Button, Disclosure) |
| BCC-15 | RAC state props, controlled veto, RAC events | OD-4 | test | test (Disclosure) |
| BCC-16 | Orphan part throws `OrphanPartError` | CF-15 | test | test (Disclosure) |
| BCC-17 | Keyboard map per APG pattern, including Tab out | CF-16 | test with `@testing-library/user-event` | test (Button, Disclosure) |
| BCC-18 | Axe clean styled and unstyled | CF-16 | none yet | not enforced (ENFORCEMENT priority 2) |
| BCC-19 | Manifest valid, truthful about kind and composition | CF-01, CCC-1, CCC-2 | `manifests.test.ts` | test |
| BCC-20 | Story per option with controls, plus two compositions | CF-18, principle 8 | none yet (story index count is phase A) | not enforced |
| BCC-21 | Server render equals hydrated | CF-25 | spec check exists for the prototype only | not enforced for `ui-v2` |
| BCC-22 | No storage, network or document writes in a base component | OD-5, principle 7 | review | review |

## 18. Changes from revision 0.9 and D1, in one place

- Withdrawn in `ui-v2` (OD-1): `as`; the revision 0.7 `as` plus `slots.root` rule; v1's `PrimitiveComponent` polymorphic types.
- Narrowed (OD-2): `slots` / `slotProps` only for internally rendered parts; `classNames` / `styles` maps removed in favour of each part's own `className` / `style`.
- Narrowed (OD-3): `ComponentDefaultsProvider` holds ABMEX-owned props only.
- Replaced (OD-4): consumer-first cancellable events (revision 0.6) and CF-13 `details` by RAC's events and controlled-mode veto, for RAC-wrapped components.
- Moved (OD-5): persistence from components to hooks.
- Kept unchanged: additive-only extension, working replaceable defaults, token authority, instance independence, the revision 0.9 styling precedence (consumer wins within a channel) and the persistence failure policy (now for the hook), the TypeScript-plus-manifest authoring model, and ABMEX's ownership of conformance for its own components only.
