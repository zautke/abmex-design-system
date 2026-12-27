# @abmex/ui

## 0.20.0

Adds `SearchComboBox` to `@abmex/ui-v2`. `@abmex/ui` (v1) and `@abmex/themes` carry no code change and move in lockstep.

### Added

- `@abmex/ui-v2`: `SearchComboBox`, a search field with an inline result list, on React Aria Autocomplete. It is composed from the ABMEX `SearchField`, `ListBox` and `Text`.
  - Parts: `SearchComboBox.Field`, `SearchComboBox.Status` (a polite live region) and `SearchComboBox.List` (an inline `ListBox` that sets `aria-busy` while loading).
  - Root props: `onQueryChange` receives the trimmed query after `debounce` ms (default 200); `loading` drives `aria-busy` and `data-loading`. `disableAutoFocusFirst` defaults to `true`, so Enter with nothing highlighted submits the field.
  - `Field` calls `onSubmit` only when no list item is highlighted. React Aria runs the highlighted item on Enter but does not stop the field's own submit.
  - Manifest, docgen parts, RAC prop-parity mapping, and stories for the root and each part. Fills governance intake wave 2, row 11.

## 0.19.0

Adds `@abmex/ui-v2`, the current head of the component library, and the Storybook that documents it. `@abmex/ui` (v1) is frozen and carries no code change; it stays for consumers until the cutover.

### Added

- New package `@abmex/ui-v2`, in lockstep with `ui` and `themes`: Base Component Contract 1.0 on React Aria Components (RAC) 1.23.0.
  - Every value export of `react-aria-components` 1.23.0 (311) and of `react-aria` 3.54.0 (160) imports from the package root under React Aria's own name. 170 RAC names are the identical object, 77 are ABMEX wrappers, and 64 are parts also reachable by dot notation (`ListBoxItem` is `ListBox.Item`).
  - Components emit `abmex-*` identity classes and pass RAC render state, `className`, `style` and `render` through.
  - Hooks: RAC's 12 hooks, every `react-aria` hook, and ports of the v1 generic hooks.
  - Dependency components behind their own subpaths: `CodeBlock`, `MarkdownRenderer`, `ColorSystem`, `ThemeEditor`. Toast is alpha at `@abmex/ui-v2/experimental/Toast`.
  - ListBox, GridList, Tree, Menu and Table scroll inside `Virtualizer` with no class override.
- `@abmex/themes`: `react-aria.tailwind.css`, a generated Tailwind layer with the `tailwindcss-react-aria-components` 2.2.0 variants (unprefixed: `selected:`, `pressed:`, `focus-visible:` and the rest) and `tw-animate-css` 1.4.0. It is a separate file; the existing Tailwind theme file and v1's compiled CSS are unchanged.
- Storybook: the group `ABMEX/UI-v2` with one entry per component, every part nested under its root, a `Hooks` group of 138 hook stories and a "Contexts and utilities" page. Docs pages render the ABMEX `CodeBlock` with formatted snippets. Add-ons: MCP (`/mcp`) and Vitest.

### Internal

- New script `pnpm test:stories` (every story as a browser test, run by hand). `pnpm check` and `pnpm test:storybook` are unchanged in scope; `ENFORCEMENT.md` lists all three.
- The governance ratchet also covers `packages/ui-v2/src`, with the new rule `px-length`.
- `docs/verification/` holds one generated coverage matrix per area and an independent audit with its resolution.
- `@abmex/ai` stays at 0.1.0 on its own version line.

## 0.18.0

Ships the `@abmex/ai` work first stamped 0.16.0 on its branch; 0.16.0 was never released, and the release follows 0.17.0.

### Added

- New package `@abmex/ai` 0.1.0 (versioned on its own, outside the `ui`/`themes` lockstep): durable AI-chat persistence as a per-origin, append-only event log.
  - Root entry: event catalogue v1 (valibot, `type@v`), envelope with canonical sha256 hashing, `clientConfigSchema`/`gatewayConfigSchema` with `parseConfig` (names the missing key and its source), and a pure `TurnFolder`/`foldTurn`.
  - `@abmex/ai/client`: IndexedDB log (`idb`, strict transactions), fold-on-read projections, BroadcastChannel hints, `sweepInterrupted` under per-turn Web Locks, and `push()` under one Web Lock with byte-capped batches.
  - `@abmex/ai/react`: `useConversation`, `useConversationList`, `useKv`, `usePending`.
  - `@abmex/ai/gateway`: Hono server with `/v1/events`, `/v1/digest` and `/v1/health`, SQLite (`better-sqlite3`) and Postgres (`pg`) stores, an upstream forwarder, and the `abmex-ai-gateway` CLI.

### Fixed

- `@abmex/ai/gateway`: CORS preflight on `/v1` is answered before bearer auth. A Postgres insert that loses a concurrent conflict re-reads the stored hash and raises `DivergedError` on mismatch instead of acknowledging a lost event.
- `@abmex/ai/client`: the log's ack and divergence cache follows broadcasts from other contexts; `sweepInterrupted` re-folds after taking each turn lock.
- `@abmex/ai/react`: every hook (`useConversation`, `useConversationList`, `useKv`, `usePending`) serializes its refolds through one queue, so an older read never overwrites a newer view, and `useConversation` still refolds on appends that arrive after the first fold.
- `@abmex/ai/client`: `Log.append` aborts its transaction when a row cannot be stored (for example a `DataCloneError`), so no earlier row of the batch commits.
- `@abmex/ai/client`: `push()` advances the cursor only on an explicit integer `ackedSeq`; a 200 without one (`{}`, an HTML page) is a `decode` error. `Log.append` recomputes every hash and refuses a supplied hash that does not match. Folds skip a `type@v` outside the catalogue (a conversation records it as an anomaly) instead of reading it as v1.
- `@abmex/ai`: wire normalization and `fromWireValue` keep an own `__proto__` property, so replication and event hashes no longer drop it. `@abmex/ai/client`: a `kv.set` for the key `__proto__` is stored as an own setting instead of changing the folded object's prototype. Without Web Locks, `sweepInterrupted` skips a turn that `withTurnLock` holds in the same context instead of interrupting it mid-stream.
- `@abmex/ai/gateway`: the `abmex-ai-gateway` bin starts when invoked through the `node_modules/.bin` symlink. The Postgres store binds `x-abmex-ctx` per request, so overlapping requests no longer mislabel each other's rows.
- `@abmex/ai/client`: folds validate a known event's payload against its catalogue schema; a stored row that fails it (for example `conversation.created@1` with a `null` payload) is skipped and recorded as an anomaly instead of making every refold throw. A `conversation.snapshot` or `kv.snapshot` older than the state already folded (its `throughSeq` below the folded cursor) is not adopted, so rows written between capture and append are no longer erased. A `part.appended`, `part.delta` or `part.state` after its turn's `turn.finished` or `turn.interrupted` is recorded as an anomaly instead of changing the ended message.
- `@abmex/ai/react`: `useConversation` publishes a new view per update and never mutates an earlier one; `foldConversationFrom` no longer mutates its input, and a message or part it changes is replaced, so `React.memo` and `[view.messages]` dependencies see updates while untouched messages keep their identity.
- `@abmex/ai/client`: `foldConversationList` takes an optional `ConversationListCache` and reads only rows newer than each conversation's cached cursor; `useConversationList` keeps one, so a streamed delta no longer rereads every conversation's history.
- `@abmex/ai/client`: `Log.append` clones the whole batch before its first await, so a payload the caller mutates while hashing runs is stored as hashed instead of under a stale hash that the gateway would refuse on every push. `push()` checks for an already-aborted `signal` before each request, so a cancel before the call or between batches stops replication.
- `@abmex/ai/gateway`: `POST /v1/events` validates each row's envelope (positive integer `seq`, integer `v >= 1`, non-negative integer `ts`, non-empty `aggregate` and `type`, hex `hash`) before the store, so a hash-valid row with a negative or fractional `seq` is refused with 400 instead of being stored where no read returns it; an unknown `type@v` payload is still accepted. The upstream forwarder honours `push()`'s byte budget (a prefix that fits, or one oversized row alone) instead of sending up to 500 rows of blob chunks in one request.
- `@abmex/ai/react`: `useKv`, `useConversationList` and `usePending` reset to their empty state when `client` becomes `undefined`, as `useConversation` already did, instead of rendering the previous client's data.

### Internal

- `@abmex/ai` tests live in `packages/ai/tests` and run in the root `pnpm check`. The workspace denies the `better-sqlite3` install script; the package ships prebuilt binaries.
- `@abmex/ui` and `@abmex/themes` carry no code change in this release; they move to 0.18.0 in lockstep.

## 0.17.0

### Changed

- `@abmex/themes`: every length token is in rem (16px = 1rem): type sizes and line heights, spacing, radius, border and ring widths, tab geometry, shadow offsets and blurs, keyframe distances. Computed values are unchanged at a 16px root (31,054 values compared in headless Chrome); a reader who changes the browser's root font size now scales the system with it. The one px exception is the `--border-width` hairline, recorded in `TOKENS.md` ("Units"). Native Swift output is unchanged.
- `@abmex/ui`: its arbitrary px values and literal px lengths are rem; the package source carries no px literal.

### Added

- Storybook: controls on every story (react-docgen-typescript; 0 of 457 stories without controls, checked by `pnpm test:storybook`), Docs pages for every component, and the `ABMEX/UI` group for `@abmex/ui` stories beside Tokens and Theme. The vendored React Aria kit's px lengths are rewritten to rem at build time; its files stay unedited.

### Internal

- `tests/package-css.test.mjs` fails on any px length in the built theme CSS except listed exceptions, and on any literal px in `@abmex/ui` source. The governance ratchet's text-below-11px rule counts rem sizes as well as px.

## 0.15.0

### Added

- Storybook 11 site in `apps/storybook` (private workspace app): Adobe's React Aria starter kits (Vanilla CSS and Hooks) skinned with ABMEX role tokens, token pages, theme pages, and a story file for every component and public hook exported by `@abmex/ui`. Mode and family toolbars; the accessibility panel on every story. Served locally, as a static build, and on adagio.

### Internal

- `packages/ui/tsconfig.json` excludes `*.stories.tsx`; the package build output is unchanged.

## 0.14.0

### Added

- `@abmex/themes`: motion scale carried over from `@braisenly/design-tokens`: durations `instant` (75ms), `fast` (150ms), `base` (250ms), `slow` (400ms), `slower` (600ms) and easings `overshoot`, `anticipate`, `bounce`, with utilities `duration-<name>` and `ease-<name>`.
- `@abmex/themes`: twelve named animations: `animate-fade-in`, `-fade-out`, `-slide-in-up`, `-slide-in-down`, `-slide-in-left`, `-slide-in-right`, `-scale-in`, `-scale-out`, `-shimmer`, `-pulse-subtle`, `-progress-indeterminate`, `-shake`.
- `@abmex/themes`: stacking-layer tokens `layer-base` to `layer-tooltip` (utilities `z-layer-<name>`) and opacity tokens `opacity-disabled`, `-muted`, `-scrim`, authored in DTCG (`scale.tokens.json`).
- `@abmex/themes`: utilities `rounded-field` and `text-2xs` in the Tailwind theme file.
- `scripts/token-census.mjs`: tokens per category and how many reach the Tailwind theme file.

### Changed

- `@abmex/themes`: `--duration-<name>` is the one name for every duration token; the older `--<name>-duration` spelling remains as an alias until the next promotion to `main`.
- `@abmex/themes`: under `prefers-reduced-motion: reduce`, every duration token becomes 1ms and the three looping animations stop. Token-driven motion that had no reduced-motion guard now stops for those users.

## 0.13.0

### Changed (breaking)

- `@abmex/themes`: `data-mode="dark|light"` is the only mode selector. The `.dark`/`.light` classes and `data-theme="dark|light"` no longer select a mode; `data-theme` selects the family only. An app that sets either legacy spelling must set `data-mode` instead before upgrading. `dark:` and `light:` utility usage needs no change.
- `@abmex/ui`: `createThemeController` and `themePrePaintScript` default to the `data-mode` attribute (was `class`). Passing `attribute: 'class'` still works for an app with its own CSS.
- `@abmex/ui`: `themeStylesheet` emits `:root, [data-mode="dark"]` and `[data-mode="light"]` blocks.

### Fixed

- `@abmex/themes`: the HeroUI and shadcn adapters re-declare their aliases on `:root, [data-theme], [data-mode]`, so a family scope nested inside another family's page (for example cev inside phosphor) re-resolves instead of keeping the outer family's colours.

### Internal

- The `dark:`/`light:` variant definition keeps nearest-scope behaviour and shrinks from 6,480 to 2,552 bytes.

## 0.12.0

No package code changes. This release adds the unified governance set.

### Added

- `docs/governance/`: `README`, `GOVERNANCE`, `PRINCIPLES`, `STYLEGUIDE`, `TOKENS`, `ENFORCEMENT`, `INTAKE`, `TERMS` and `ONBOARDING`. One rule set for the system, its consumers and donor intake, with change classes 0 to 3.
- `docs/decisions/base-library.md`: React Aria Components is the base library; HeroUI v3 is a replaceable styled layer; the Base Component Contract wording wins over `SPEC.md` for CF-06, CF-07 and CF-11 (owner rulings, 2026-12-06).
- `scripts/check-governance.mjs` and `scripts/governance-baseline.json`: a ratchet in `pnpm check` that counts known rule violations (rank-vocabulary folders, exported `Base*`, raw colour literals, text under 11px, consumer names, HeroUI imports). A count may only fall.
- `.claude/skills/abmex-onboarding`: the in-harness trigger for the onboarding protocol.

### Changed

- `CLAUDE.md`: agents onboard first.
- Recorded as ruled, not yet implemented: `data-mode` becomes the only mode selector (decision D4).

## 0.11.0

### Fixed

- `@abmex/themes`: the Tailwind `dark:` and `light:` variants now follow `data-mode`. They were keyed only on `.dark`/`.light` and `data-theme="dark|light"`, so under a family keyed on `data-mode` (cev, or phosphor driven by `data-mode`) `dark:` utilities kept firing in light mode while the tokens resolved light. The variant scopes are now generated from the token mode selectors, so `data-mode` outranks a class or legacy `data-theme` on the same element, exactly as the tokens do. An overlay family's bare attribute (`data-theme="cev"` without `data-mode`) counts as the dark scope it is in the tokens. An element matching both a dark and a light scope is light, as in the tokens. Nested scopes now resolve to the nearest one for up to four alternating levels; before, a root mode with two nested flips fired neither variant. `@abmex/ui/tailwind.css` is rebuilt with the corrected variants.

### Added

- Family gates in `pnpm check`: the generator suite now runs there and asserts that committed phosphor and cev CSS equals generator output, that cev defines every phosphor color role, and that the nested-scope selectors are emitted. A Tailwind 4.3 compile guard covers the phosphor bridge with the cev overlay, and the package type check consumes `@abmex/themes/mui`. `pnpm test:browser` checks both variants against the nearest-scope rule in Chrome against the computed `color-scheme` the tokens resolve, for every chain of ten scope kinds up to three deep under five root states.

## 0.10.0

### Added

- `@abmex/themes`: a second theme family, `cev` (the claude-export-viewer theme), generated by the same `build.py` (`-f|--family cev`, palette in `build/palette_cev.py`) and held to the same identity and contrast gates (200 pairs, 0 failing). It ships as `@abmex/themes/cev/cev.tokens.css`, an overlay loaded after `phosphor.tailwind.css`: `data-theme="cev"` selects the family and `data-mode="dark|light"` the mode, and the existing Tailwind bridge serves both families. Phosphor output is byte-identical.
- `@abmex/themes/mui`: `muiThemeOptions(overrides?)` returns MUI 7 theme options whose palette is ABMEX role variables (`colorSchemeSelector: '[data-mode="%s"]'`, `nativeColor`), so one MUI theme follows every family and mode. Consumer overrides are merged into the options before `createTheme`. It imports nothing from MUI, so it adds no dependency; the consumer brings `@mui/material` 7.3 or newer (`nativeColor`).

## 0.9.0

### Added

- Six reusable primitives: `Text`, `Icon`, `Button`, `IconButton`, `BaseLayoutContainer` and `LayoutContainer`, built on the Base Component Contract rev 0.9 foundation (`packages/ui/src/primitives/foundation`): provider defaults merged with instance props, slot props, composed root refs, Tailwind utility classes on HTML elements with no consumer compiler required.
- Public primitive metadata shipped with the package: `@abmex/ui/primitive-manifest.json` and `@abmex/ui/primitive-options.schema.json`, generated at build and checked against the package identity and contract revision.
- Executable contract evidence: `docs/superpowers/plans/2026-10-25-six-primitives-evidence.md` and a public demo (`packages/ui/demo`).

### Fixed

- `composeRefs` keeps the composed callback ref's identity while its ordered constituent refs are unchanged, so provider and instance refs (including `slotProps.root`) are not detached and reattached on every rerender.

## 0.8.0

First release under the Merlyn-derived release protocol (`docs/protocols/RELEASE_PROTOCOL.md`): trunk versions are exactly `MAJOR.MINOR.PATCH`, published under `latest`; the `next` dist-tag is retired. `publish.yml` fails a trunk publish whose version is not three numbers and checks that both packages share one version. Contents are the `0.7.0-next.2` to `0.7.0-next.11` prereleases below, unchanged.

## 0.7.0-next.11

### Added

- `ModelPicker` accepts `renderModelAccessory(model)`: a per-model control placed at the end of that model's row (Merlyn uses it for an OpenAI reasoning-effort `SegmentedControl`). The consumer owns the state and persistence. With an accessory the picker renders as a popover dialog of rows (model button + accessory), because a listbox option must not contain interactive controls; using the accessory neither selects the model nor closes the picker. Without it, the listbox `Select` is unchanged.
- Keyboard in the accessory mode keeps the listbox model on the model buttons: focus starts on the selected model; ArrowUp/ArrowDown, Home/End and type-to-find move between models; Tab reaches each row's accessory, and keys pressed inside an accessory are left to it.

## 0.7.0-next.9

### Added

- `SettingsFields`: settings sections described as data. Each section is `{ title, description?, fields }` and each field is a controlled spec: `{ kind: 'segmented', options, value, onChange }`, `{ kind: 'toggle', checked, onChange, stateLabels?, hint? }` or `{ kind: 'text', value, onChange, placeholder?, type?, onBlur? }`, all with optional `label`, `ariaLabel`, `description`, `disabled`. It renders the same `SettingsSection` / `SettingsField` / `SegmentedControl` / `Switch` composition as the hand-written panels, so a consumer passes only values and persistence callbacks.
- `ToolsPanel` accepts `sections` (`ToolsPanelSectionsProps`) and renders them through `SettingsFields`, for apps whose tool settings differ from the fixed set. The fixed `values` / `onChange` shape is unchanged (now named `ToolsPanelValuesProps`; `ToolsPanelProps` is the union of both).

## 0.7.0-next.8

### Changed

- `@abmex/themes`: Phosphor tokens gain a Layer 1 identity palette. Every distinct color has one name (`--mint`, `--bone`, …) declared per theme between `theme-editor: identities` markers, and every role (`--bg`, `--primary`, …) now aliases its identity with `var()`. Resolved colors are unchanged (contrast audit 200 pairs, 0 failing). The generator fails when a color has no identity or a name is bound to two hexes.
- Theme editor (`parseSemanticVariables`): a role aliasing an identity resolves to the identity's literal, so pickers keep showing colors; identities are never listed. Components consume roles only.

## 0.7.0-next.7

### Fixed

- `MessageList`: the `role="log"` scroller is now `position: relative`, so it is the containing block of absolutely positioned descendants. Before, an `sr-only` label (`TaskList` status text, or any `absolute` child) inside a message resolved against the outer wrapper, escaped the scroller's clip at its static position, inflated every `overflow: hidden` ancestor, and the tail `scrollIntoView` scrolled those ancestors too, shoving the whole conversation above the host viewport.
- `MessageList` follows the tail with `scrollTo` on the log itself instead of `scrollIntoView` on a trailing sentinel. `scrollIntoView` also scrolls every scrollable ancestor (`overflow: hidden` included), so any overflow in the host's layout chain could push the log out of view. The sentinel `<div>` inside the `<ul>` (invalid list content) is gone.

## 0.7.0-next.6

### Changed

- Publish workflow posts a completion webhook (status, version, dist-tag, packages, run URL) so the agent that triggered the publish can react. No runtime changes.

## 0.7.0-next.5

### Added

- `ButtonGroup` `variant="spaced"`: negative-space separation (gap only, no frame or divider; `ButtonGroupContext` false). Salvaged from the largo `IconButtonGroup` primitive as a variant of the existing group instead of a second component.

## 0.6.4

### Fixed

- `Tabs.Tab.Meta` in the rail aligns under the label instead of under the icon: after a `[data-slot=icon]` sibling it indents by `--tab-icon-size` (default `0.875rem`) plus the trigger gap.

## 0.6.3

### Fixed

- `ThemeToggle` keeps keyboard focus during the theme cross-fade: it now sets `aria-disabled` and ignores clicks while transitioning, instead of `disabled`, which dropped focus to `<body>`.

## 0.6.2

### Added

- Standalone CSS layers for apps that compose `@abmex/ui/phosphor/*` instead of importing `styles.css`: `@abmex/ui/phosphor/mask.css` (`@property --mask-fade-*`, `@utility mask-fade*`, `data-overflow-*` rules) and `@abmex/ui/phosphor/theme-transition.css`. `copy-css.mjs` emits them from the same sources it inlines into `styles.css`. Import them in the app's Tailwind v4 entry after `@import "tailwindcss"`. Importing them as well as `styles.css` is safe: Tailwind merges the duplicate `@utility` and `@property` definitions into one, and `theme-transition.css` repeats identical plain rules (same result, a few hundred duplicate bytes).

## 0.6.1

### Added

- `ButtonGroup` (`@abmex/ui`, `@abmex/ui/button-group`): joined-segment container for icon buttons — one `ph-field` frame (`ring-1 ph-border`), hairline dividers between direct children, no inner radii, focus outlines drawn inset, `role="group"`. Kit segments (`Tabs.OrientationToggle`, `Tabs.Switcher`) detect it and drop their own frame/radius.
- Theme toggle family (`@abmex/ui`, `@abmex/ui/theme-toggle`), a port of the labsupapg toggle with no GSAP/motion dependency:
  - `ThemeToggle` — `size-9` icon button; the sun↔moon morph animates path `d` with SMIL `<animate>` + `beginElement()`. `THEME_ICON_PATHS` re-authors labsupapg `IconPaths.theme` with an identical command sequence (8 × `M L` dots + `M C C C C Z`) so every coordinate interpolates. Reduced motion jumps straight to the new shape. Caller props spread before the kit's own, and `onClick` composes with `onToggle` (fixes the labsupapg spread).
  - `ThemeTransitionSlider` — native range 150–1000 ms, step 25; reads/writes `--theme-transition-duration` on `<html>`; controlled `value` or uncontrolled; `onValueChange(ms)`.
  - `createThemeController({ target, attribute, values, storageKey, initial })` / `useThemeController`. Attribute: explicit option → computed `--theme-attribute` on the target → `'class'`. Sets `color-scheme`; resolves `system` via `matchMedia` with a change listener; adds `html.theme-transitioning` for the computed duration around the swap; `releaseNoTransition()` (double rAF, also a standalone export); mirrors `{ pref, resolved }` to localStorage under `storageKey`.
  - `themePrePaint` / `themePrePaintScript(storageKey, attribute?, values?)` — a self-contained inline `<head>` snippet: applies the stored or system theme and adds `html.no-transition`.
  - `theme-transition.css` (inlined into `styles.css`): `--theme-transition-duration: 550ms`, the labsupapg 26-stop `--theme-easing` `linear()`, explicit `transition-property` (background-color, color, border-color, fill, stroke, box-shadow), `[data-no-theme-transition]` opt-out, `html.no-transition`, reduced motion → `0ms`.
- Phosphor tokens declare `:root { --theme-attribute: class; }` (generated by `build.py`).
- `Tabs.Switcher` `triggerClassName` styles the caret button (`className` styles the wrapper).

### Changed

- `Tabs.OrientationToggle` is an icon radiogroup: default `labels` are lucide `MoveHorizontal` / `MoveVertical`, new `itemLabels` prop names the radios ("Horizontal tabs" / "Vertical tabs", also the tooltip), buttons are `size-9`, the checked radio is `ph-primary-soft`.
- Removed the inactive-tab kind stripe (`data-slot="stripe"`); the kind colour shows on the active indicator, `Chip` and icon only, matching the mockup.
- Kit lint: `eslint-plugin-react-hooks` is registered for `packages/ui/src` (`rules-of-hooks`, `exhaustive-deps`), so the inline `react-hooks/*` directives resolve. `Switcher`'s outside-click listener calls the latest `close` through `useEffectEvent`.

### Removed

- The deprecated `ButtonGroupProps` type alias of `SegmentedControlProps` (no consumers); the name now belongs to the new `ButtonGroup`. `ButtonGroupOption` stays.

## 0.6.0

### Added

- `src/styles/mask/` (inlined into `styles.css`): the `mask-fade` utility, an opacity-gradient mask on both axes (`mask-image` x + y gradients, `mask-composite: intersect`), with sizing utilities `mask-fade-x-*` / `-y-*` / `-start-*` / `-end-*` / `-top-*` / `-bottom-*` (spacing steps, lengths, percentages) and knobs `--mask-fade-size|from|mid|mid-at|to|duration|ease`. `--mask-fade-{start,end,top,bottom}-size` are registered with `@property` (`<length-percentage>`, `inherits: true`) so they animate. `[data-overflow-<edge>="false"]` zeroes an edge. See `src/styles/mask/README.md`.
- `useOverflowEdges(axis)` → `{ ref, edges, node }`: tracks clipped edges of a scroll container and writes `data-overflow-*` onto that element. Exported from `@abmex/ui` and `@abmex/ui/tabs`. Types `OverflowAxis`, `OverflowEdges`.
- Phosphor folder roles `--ph-folder`, `--ph-paper`, `--ph-folder-edge`, `--ph-page` (light: `#efeae2`, ivory `#fcfaf2`, `#e2ddd7`, `#f5f4ef` from the Sheets mockup; dark: `surface`, `surface-2`, `border`, `bg`, so dark is unchanged) with `bg-ph-*` utilities, and `--ph-tab-flare: 6px`. Contrast audit: 200 pairs (text roles on folder/paper/page added), 0 failures.

### Changed

- Tabs are manila folder tabs on paper. `Tabs` root is the folder frame (`bg-ph-folder p-1.5`, `pt-0` horizontal / `pl-0` vertical). `SheetList` strip is `ph-folder`; inactive tabs are flat with hairline dividers; the selected tab is `ph-paper`, `z-10`, flared at its foot (`::before`/`::after` radial gradients, `--ph-tab-flare`), no bottom border. The active indicator is an inset `box-shadow` (was `::before`); the inactive kind stripe moved to an inner `data-slot="stripe"` span. The selected tab no longer tints with its kind colour. `Panel` is `bg-ph-paper` with radius and `shadow-ph-surface`. `Rail` is `ph-folder` without its right border.
- `SheetList` scroller and the `Rail` list use `mask-fade` + `useOverflowEdges` (scroll arrows unchanged); the tablist has no gap and `--ph-tab-flare` inline padding.
- `Tabs.Tab.Label` truncates with CSS end-ellipsis by default; pass `max` to opt into middle truncation (was always middle-truncated at 24).
- `Tabs.Tab.Chip` is a filled tint of the kind colour (was outlined).
- Forced colours: the selected tab keeps its `Highlight` outline; flares are hidden; dividers and stripes use `GrayText`.
## 0.5.0

The theme editor is one tier with one picker, authored in OKLCH, and every control is bound.

### Changed (breaking)

- **The `ph-` prefix is gone** (kb decision 2026-10-05 #2: every theme uses the same prefix-free token names). Roles are `--bg`, `--surface`, `--primary`, `--fg-muted`, … (were `--ph-*`). Utilities are `bg-surface`, `text-fg-muted`, `border-border`, `shadow-overlay`, `rounded-base` (radius), `ease-base` (were `bg-ph-surface`, …, `rounded-ph`, `ease-ph`). Tailwind keys are `--color-<role>`, `--shadow-<role>`, `--radius-base`, `--ease-base`; `--font-sans` / `--font-mono` are Tailwind's own keys, overridden by the theme's unlayered `:root` values. The splash keyframes are `splash-spin`. The generator (`build/build.py`) emits the new names and wraps the roles in `theme-editor: roles` markers, which `parseSemanticVariables` uses in place of the prefix. The HeroUI and shadcn adapters drop their identity mappings (`--surface: var(--surface)` would be a cycle); the theme defines those names directly. Token values are unchanged (contrast audit identical: 170 pairs, 0 failing).
- `Theme.colors` is `Record<ColorFamily, ColorLCH>` (`{ l, c, h }`, OKLCH) instead of hue/saturation. Each family is an anchor equal to the dark-twin value of the Phosphor role it drives (`DEFAULT_LCH`): slate → `--ph-fg-muted` (+ `--ph-border`, `--ph-border-strong`), teal → `--ph-primary` (+ `-hover`, `-soft`, `-soft-fg`, `--ph-focus`), rose → `--ph-danger*`, emerald → `--ph-success*`, amber → `--ph-warning*`. `ColorHS` / `DEFAULT_HS` remain only as deprecated migration inputs.
- `ThemeEditorPanel`: the hue/saturation slider cards are gone. Families and tokens share one row (text field, swatch → the full `ColorSystem` picker with HEX / RGB / HSL / OKLCH, CLEAR). Prop `handleRawChange(family, 'h'|'s', n)` is replaced by `handleFamilyChange(family, ColorLCH)`; new optional `onResetAll` performs Reset All as one write.
- `ColorSystem` holds and emits OKLCH (`oklch(L% C H)`), and ignores the echo of its own last emission, so L/C/H moves no longer quantise to 8-bit sRGB or snap back.

### Added

- `themeStylesheet(theme)`, `familyRoleVars`, `deriveRole`, `normalizeFamilyColors`, `formatOklch`, `parseColorToLch`, `FAMILY_ROLE_DEFAULTS`, `FAMILY_ANCHOR_ROLE`. A family move is transferred onto each role per twin (lightness offset, chroma ratio, hue offset, gamut-mapped to sRGB); the dark-twin anchor role becomes the pick exactly. The stylesheet re-declares roles on Phosphor's own twin selectors, so a pick never leaks into a nested `.light` scope the way an inline style on `<html>` did.

- `ROLE_VAR_PREFIX` / `roleVar(role)`: the palette tables are keyed by prefix-free role names (`primary`, `fg-muted`, …); `roleVar` is the only place a role becomes a custom property. Phosphor still ships `--ph-<role>`; the `@abmex/themes` extraction drops the prefix and changes only this constant.

### Changed

- Victor Mono is one step smaller everywhere and two steps smaller in the theme editor (user directive 2026-10-05). New size steps below Tailwind's `xs` (12px): `text-2xs` 11px/16px and `text-3xs` 10px/14px (`@theme`). Mono `text-xs` → `text-2xs`, theme editor and ColorSystem mono → `text-3xs`, code blocks 13px → 12px, inline code 0.85em → 0.78em, splash text 12px → 11px.

### Fixed

- Token pickers open on the token's live value (family edits included), not its stylesheet default.
- Out-of-sRGB picks are mapped before they are emitted. The picked anchor role is clipped per channel (`clipToSrgb`), the way Chrome paints it, so it matches the swatch and the HEX field. Derived roles are chroma-reduced (`toSrgbGamut`). `contrastRatio` measures both colors as painted (sRGB-clipped), so the fill-ink decision holds on screen.
- Palette rows: the truncated "drives --ph-…, …" line is a "drives N roles" disclosure listing every bound role (fill ink included) with its live swatch.
- Generated fill text (`--ph-primary-fg`, `-danger-fg`, `-success-fg`, `-warning-fg`) always clears WCAG 4.5:1. The tinted twin inks are used when one of them passes; for mid-luminance fills such as `#777` that neither tinted ink can serve, pure black or white is used (`fillInk`). The decision is made on the emitted (rounded) values, so a fill on the boundary cannot round below 4.5:1.

### Added

- `tabs` family (`Tabs` compound, no HeroUI / React Aria import): `Tabs` root (controlled/uncontrolled `value`, `orientation`), `Tabs.SheetList` (direction B: flexible-width folder tabs, overflow arrows, `after` slot), `Tabs.Rail` + `Tabs.RailGroup` (direction D: 280px vertical list, filter field, collapse), `Tabs.Tab` with `.Label` (middle truncation, double-click rename), `.Chip` (kind colour), `.Meta`, `.Close` (unsaved dot → ✕ on hover), `Tabs.Panel`, `Tabs.OrientationToggle` (2-segment radiogroup), `Tabs.Switcher` (direction C: caret button, filterable grouped jump list; controlled `open`/`onOpenChange`; the consumer binds the shortcut via exported `matchesShortcut`, the kit adds no global key handlers). ARIA tablist/tab/tabpanel with roving tabindex; `--ph-*` roles only.
- Tabs behaviour ported from the mdeditor tab system: focusable Close outside the `role="tab"` element ("Close {label} tab", rename input "Rename tab", `label`, `visibility`), Delete-to-close; wheel-to-horizontal scrolling; focusable overflow arrows with edge `aria-disabled`; active tab scrolled into view; enter/exit animation with `motion` (`standard`/`reduced`/`none`, honours `prefers-reduced-motion`); kind `color` fill and stripes; forced-colors styling; rename Escape/Enter/focus fixes; flexible sheet width (`tabMinWidth`/`tabMaxWidth`) and `density`; roving fallback when the selected tab is filtered out; per-root scoped ids; `disabled` tabs; separator before `after`; `data-slot` / `data-*` state attributes. New types `TabsMotion`, `TabsDensity`.
## 0.4.0

The kit's skin is now **Phosphor**: a matte instrument-panel theme, dark by default with a bone-paper light twin, from the Phosphor design system (claude.ai artifact, 2026-10-01).

### Added

- `src/styles/phosphor/` — the framework-agnostic theme: `phosphor.tokens.css` (the `--ph-*` interface for both themes), `phosphor.tailwind.css` (Tailwind v4 `dark:`/`light:` variants, `bg-ph-*`/`text-ph-*`/`border-ph-*` utilities, base styles), `adapters/heroui.css`, `adapters/shadcn.css`, `adapters/_template.css`, `phosphor.fonts.css` + `fonts/` (Rethink Sans, Victor Mono; SIL OFL 1.1). Values are generated by `build/build.py` from `build/palette.py` (170 contrast pairs, 0 failures). Shipped at `@abmex/ui/phosphor/*` for apps that want the theme without the components.
- `phosphorPrism` — a react-syntax-highlighter Prism style whose every colour is a `--ph-*` token. `CodeBlock` uses it.
- Theme scope: no class → dark; `.light` / `[data-theme="light"]` → light, on any element, nesting allowed.

### Changed

- `dist/styles.css` is `src/styles/tailwind.css` with its relative imports inlined, so one `?raw` string carries the whole theme; fonts ship in `dist/fonts/`.
- Component tokens keep their names (`--color-chat-bubble-user-bg`, …) but are `@theme inline` aliases of `--ph-*` roles. Reskin by overriding `--ph-*`.
- Every component moved from `slate`/`teal`/`rose`/… classes to Phosphor roles; text under 12px is now 12px; data is set in Victor Mono.
- `SplashLoader` is one quiet ring (orbs removed); `.icon-btn-32` is matte (`ph-surface-2` hover, `ph-primary-soft` active, `ph-focus` ring).
- `parseSemanticVariables` lists `--ph-*` as group `phosphor`, bounds the HeroUI bridge with an end marker, and skips `--color-*` aliases of `--ph-*` (overriding an inline alias has no effect). `ThemeEditorPanel` lists the Phosphor group first.

### Removed (breaking)

- Tokens no component read: `--color-tictac-*`, `--color-header-btn-*`, `--color-loader-*`, `--color-empty-*`, `--color-error-*` (except `--color-error-text`), `--color-chat-formatbtn-*`, `--color-conn-input-*`, `--color-conn-error-text`, `--color-drawer-closebtn-*`, `--color-drawer-dropdown-*`, `--color-drawer-optbtn-*`, `--color-drawer-search-icon`, `--color-drawer-search-input-*`, `--color-inputbar-sendbtn-*`, `--color-inputbar-stopbtn-*`, `--color-modelpicker-bg|border|border-focus|text`, `--color-themebtn-*`.
- `.header-gradient`, `.header-aurora`, `.header-orb*`, `.splash-orb*` and their keyframes.

## 0.3.2

Theme editor brought up to the current token surface.

### Changed

- `ThemeEditorPanel` groups the semantic variables by component prefix (Chat, Drawer, Input bar, Markdown, …) in collapsible sections with a per-group override count, adds a filter field, and lists the HeroUI v3 bridge (`--accent`, `--surface`, `--field-*`, …) as its own "HeroUI bridge" group — that block is the ~15-variable reskin seam and was not editable before. Every override input carries `aria-label="Override <token>"`.
- The panel now consumes its own `--color-themeedit-*` tokens (background, borders, title, family labels, slider track/thumb, reset button) instead of hard-coded `slate`/`teal` classes, so those tokens are no longer dead.
- `parseSemanticVariables` returns a `group` per variable and honours the `theme-editor: heroui-bridge` marker comment in `styles.css`; everything declared after the marker is exported as group `heroui`.

## 0.3.0

Image attachments in the composer — presentation only, as always.

### Added

- `PromptComposer` gains `attachments`, `onFiles`, `onRemoveAttachment`. With `onFiles` wired, pasting (Ctrl/Cmd+V) or dropping image files hands the `File`s to the host; the composer claims the paste only when it carried an image, so plain text keeps landing in the textarea. A dashed border marks an active drag. Send is enabled for image-only messages once every chip is `ready`, and blocked while any chip is `pending`.
- `AttachmentStrip` + `ComposerAttachment` — the pending chips (56 px thumbnails, spinner, error ring, hover ×). The host owns ingest, storage and the preview object URLs.
- `imageFilesFromDataTransfer(dt)` — the paste/drop extraction rule (`files` when present, else image `items`; never both), exported for hosts with their own drop zones.
- `useInputBarController().submit({ allowEmpty })` — lets an image-only send through with empty text; nothing is written to prompt history for it.
- `OOCMessageType` gains `'images_dropped'`.

## 0.2.0

Rebuilt on **HeroUI v3**, reorganised into families, and stripped of business logic. The package is now a presentation kit: it renders and it emits intent, and it does nothing else.

### Breaking

- **`@heroui/react` + `@heroui/styles` are new peer dependencies.** Consumers install them and import `@heroui/styles` **before** `@abmex/ui/styles.css` — that order is load-bearing, or HeroUI's stock accent wins the cascade. They are peers (not dependencies) so exactly one copy of React Aria owns focus and portal context; two copies silently break menus, overlays, and focus traps.
- `ButtonGroup` → **`SegmentedControl`**. The old name described HeroUI's layout wrapper, not what this actually is. `ButtonGroupOption` / `ButtonGroupProps` remain as deprecated type aliases.
- **`ChatPane`, `InputBar`, and `ButtonGroup` are removed.** Merlyn was cut over and the originals deleted in the same release, so no consumer was left stranded on them. Replacements: `MessageList` + `ChatBubble` + the `chat/*` rows; `PromptComposer`; `SegmentedControl`.
- `InputBar`'s built-in prompt-history persistence (`promptHistoryStorageKey`, `onStoragePersist`) does **not** carry over to `PromptComposer`, which is fully controlled. History remains available via the headless `useInputBarController` hook, which the consumer opts into.
- `ChatPane` has no drop-in replacement **by design**: it knew how to read a `DbConversationItem` union, which is a persistence shape. Mapping your domain onto `ChatBubble` / `ModelBadgeRow` / `SystemNoticeRow` / `JsonInspectorRow` is now the consumer's job — see `entrypoints/sidepanel/ChatTimeline.tsx` in the Merlyn repo for a worked example.

### Added — the chat elements

Components that existed only as private functions inside `ChatPane.tsx` and `MarkdownRenderer.tsx` are now first-class and reusable:

- `ChatBubble` (now takes `role`/`content` primitives, not a persistence row type), `StreamingCursor`, `StreamingRate`, `MessageList`, `ScrollResumeButton`, `SystemNoticeRow`, `ModelBadgeRow`, `JsonInspectorRow`, `TransportLogPanel`, `ChatEmptyState`, `MessageViewToggle`, `CodeBlock`.
- `useStreamingRate` — the live tokens/sec computation, split out of the view it used to be fused with. The anti-jitter constants (minimum observation window, minimum chars, chars-per-token) came with it.

### Added — settings, previously app-only

`SettingsModal`, `ScrollableTabStrip`, `ProviderSettingsPanel`, `SecretKeyInput`, `JsonConfigEditor`, `McpServerList` / `McpServerRow`, `SecretsList`, `ToolsPanel`, `SettingsSection` / `SettingsField` / `SettingsRow` / `SettingsList`, `CopyCommandCallout`.

`ToolsPanel` is the sharpest example of the boundary: its source wrote Dexie's `appState` table on every keystroke. It is now fully controlled — `values` in, `onChange` out — and where those values live is entirely the consumer's problem.

### Added — conversations, primitives, theme

- `ConversationsDrawer`, `ConversationListItem`, `ConversationSearchField`, `ConversationEmptyState`.
- `StatusDot` and `CopyButton` — extracted from five separate hand-rolled copies (`statusDot` in `SettingsModal`, `statusColor` in `McpSection`, the dot in `ConnectionIndicator`, copy logic in `CodeBlock` and `OllamaOriginsHelper`). `CopyButton` takes an injectable `onCopy`, so it survives non-secure contexts where `navigator.clipboard` is undefined.
- `ThemeEditorButton`, plus `cn` promoted out of `MarkdownRenderer.tsx` into `utils/cn`.

### Accessibility

HeroUI's React Aria foundation fixed real defects rather than merely restyling:

- Conversation rows were `<div onClick>` — unreachable by keyboard, announced as nothing. They are real buttons now.
- The conversation overflow menu was a hand-rolled div with a document-level `mousedown` listener: no menu roles, no arrow keys, no Escape, no focus return. It is now a HeroUI `Dropdown`.
- The drawer gained Escape-to-close and `inert` when off-screen; it previously had no keyboard dismissal and kept its controls in the tab order while hidden.
- `ScrollableTabStrip` kept its bespoke implementation deliberately: its roving tabindex, wheel-to-horizontal-scroll, and edge-scroll behavior are richer than the stock tabs, and a11y was not traded for a logo.

### Styling

`styles.css` gained a **HeroUI semantic token bridge**: ~15 variables map HeroUI's surface (`--accent`, `--surface`, `--danger`, `--field-*`, `--radius`) onto the kit's palette. Reskin the whole library by overriding those — not by forking the ~120 `--color-*` component tokens, which exist for nudging one surface without disturbing the system.

### Notes

- Every prop that replaced a piece of plumbing carries a `// WIRING:` comment naming what the consumer must supply and why. There are 36 of them; together they are the integration contract.
- HeroUI is externalized in the build output (bare `from "@heroui/react"`, zero React Aria bundled).

## 0.1.0

Initial public release. Reusable React UI extracted from Merlyn (the WXT MV3 browser extension).

### Components

- `ErrorBoundary`, `SplashLoader`, `TokenCounter`, `ConnectionIndicator`, `ContextWindowTracker`, `MarkdownRenderer` (+ `cn` helper).
- Layout primitives: `LayoutContainer` plus named region wrappers (`AppRootLayoutContainer`, `HeaderLayoutContainer`, `BodyLayoutContainer`, `ChatColumnLayoutContainer`, `ChatMainLayoutContainer`, `InputLayoutContainer`, `OverlayLayoutContainer`).
- Inputs: `ButtonGroup`, `ModelPicker`, `InputBar` + `InputBarKeyboardHandler`.
- Containers: `ChatPane`, `ConversationsDrawer`.
- Theme surface: `ColorSystem`, `ThemeEditorPanel`.
- `AppFooter` (takes a `version: string` prop).

### Hooks

- `useReadlineKeys`, `useTabIndent` for textarea composers.

### Provider / adapters

- `<MerlynUIProvider value={adapters}>` dependency-injection seam.
- Required adapter ports: `PersistenceAdapter`, `ProviderRegistryAdapter`, `ToolExecutorAdapter`. Optional: `McpAdapter`, `WebContextAdapter`, `KeyboardAdapter`, `ThemeTokenAdapter`, `TransportDebugAdapter`.

### Types

- `Conversation`, `DbConversationItem`, `ChatMessage`, `ModelInfoMessage`, `OOCMessage`, `ConversationItem`, `TokenUsage`, `ModelSnapshot`.
- `ProviderModel`, `ProviderConfig`, `ProviderProbeResult`, `ProviderState`, `ProviderStatus`.
- `Theme`, `ColorFamily`, `ColorHS` + `COLOR_FAMILIES`, `DEFAULT_HS`, `SHADES`, `DEFAULT_THEME`.
- `CanonicalTool`, `CanonicalKernelMessage`, `RuntimeEvent`, `JsonValue`.

### Styles

- `@abmex/ui/styles.css` — single `@theme` token source. Consumer apps import once; Tailwind v4 picks up the package's `@source` directive for component-level utilities.

### Notes

- Strict-ESM consumable: `MarkdownRenderer` uses an explicit prism style file specifier so raw Node ESM resolves the package without `ERR_UNSUPPORTED_DIR_IMPORT`.

Peer dependencies: React 19.2, React DOM 19.2, Tailwind CSS 4.2, `lucide-react` 0.575.
