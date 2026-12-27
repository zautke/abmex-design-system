# Donor intake backlog

What is worth bringing into the system from the six donor projects, merged into one ranked list. This is a suggestion list for the owner, compiled on 2026-12-03 from one independent audit per project. It authorises nothing by itself: each item still goes through the intake steps in [GOVERNANCE.md](GOVERNANCE.md#donor-intake).

**How to read it.** An item is a component, hook, token, theme or piece of tooling (see [TERMS.md](TERMS.md)). Each item has one disposition: **import** (the system has no equivalent), **contribution** (features added to an existing system component) or **declined**. Ratings are 1 to 10 for worth, as judged by the auditing agent from source; where several donor projects offer the same thing, the highest rating is shown. Effort is S, M or L. Nothing in the audits was built or run in a browser, so behaviour claims are from reading source unless marked otherwise.

Full per-item tables, with paths, dependencies and declined items, are in the knowledge base under `projects/shared-design-system/opus-inventory/`:

| Project | Checkout audited | Import | Contribution | Declined | Notes |
|---|---|---|---|---|---|
| donor-braisenly-design | `claude-design` @ `19933c9` | 11 | 16 | 38 | `braisenly-design-inventory`, `braisenly-design-candidates` |
| donor-design-system | `development` @ `a899e70` (dirty) | 14 | 9 | 21 | `design-system-inventory`, `design-system-candidates` |
| donor-braisenly-ui | feature branch @ `35f603e` (62 uncommitted paths, untouched since 2025-10-08) | 6 | 3 | 27 | `braisenly-ui-inventory`, `braisenly-ui-candidates` |
| blogg | `development` @ `75896ce` | 3 | 7 | 27 | `blogg-inventory`, `blogg-candidates` |
| Merlyn (`wxt-prompt`) | `development` @ `7e7f439` | 11 | 7 | 28 | `merlyn-inventory`, `merlyn-candidates` |
| mdeditor | `development` @ `63ab1cd` | 9 | 7 | 33 | `mdeditor-inventory`, `mdeditor-candidates` |

The destination's own inventory and its gap list (`GAP-…` IDs used below) are in `abmex-design-system-inventory` and `abmex-design-system-gap-assessment`.

## Step 0: fix the destination first

The audits found defects in the system itself. Donor features should not be layered on top of them. All are class 0 repairs.

| Defect | Where | Gap | Verified? |
|---|---|---|---|
| Tab and Shift+Tab are swallowed, so keyboard focus cannot leave the composer | `composer/InputBarKeyboardHandler.tsx` | F1 | Source read; `preventDefault` on Tab confirmed by the lead |
| Reveal toggles are removed from the tab order | `settings/SecretKeyInput.tsx`, `settings/SecretsList.tsx` | F3 | Source read |
| Drawer is a dialog with no focus move, no focus return, and a document-level Escape listener | `conversations/ConversationsDrawer.tsx` | F4 | Source read |
| "Copied" is never announced: a fixed `aria-label` overrides the visible text | `primitives/CopyButton.tsx` | F6 | Source read; fixed label confirmed by the lead |
| Engine CSS `.tag { display: inline-flex }` probably collides with the highlighter's `token tag` class and collapses whitespace in markup code | `chat/CodeBlock.tsx` with `dist/styles.css` | new | Inferred from source; needs a browser check |
| `prose` classes appear inert: no typography plugin is installed | `chat/MarkdownRenderer.tsx` | new | Inferred; needs a browser check |
| Runtime user themes may not apply in light mode under `data-mode` | `utils/themePalette.ts` | T5 | Inferred; needs a browser check |
| `aria-label` on elements with no role; `div` inside `ul`; hover-only controls | status and chat families | F7, F8 | Source read |

## Wave 1: contributions to components the system already has

Ordered by rating. Each row merges what several donor projects offer for the same component.

| # | System component | Features to add | Donor projects | Rating | Effort |
|---|---|---|---|---|---|
| 1 | `CodeBlock` | Line numbers with a toggle; highlighted line ranges; diff lines; file-title header; a path that accepts already-highlighted MDX `pre` output and copies the rendered text; a reset for highlighter token classes; syntax colours as tokens. Move it out of the `chat` folder and split the highlighter behind a lazy subpath. From chatgpt-index (built in ui-v2 2026-12-21 as `copyVisibility`, `highlighter`, `languageAliases`, `wrap` and the `/light` entry): the copy control always visible, never shown only on hover or focus (unreachable on touch; ui-v2's `copy` part is `opacity-0` until hover or focus-within); the light highlighter build with an explicit language and alias registry instead of the full build, which bundles every language Prism knows (chatgpt-index registers 23 languages plus fence aliases in `ui/src/lib/highlightLanguages.ts`); an opt-in to scroll long lines instead of wrapping them (ui-v2 fixes `pre-wrap`). | blogg, donor-braisenly-design, mdeditor, donor-design-system, chatgpt-index | 9 | M |
| 2 | `MarkdownRenderer` | Fix for code fences with no language being rendered inline (done in ui-v2: a fenced block reaches `code` with its trailing newline, checked 2026-12-21); document prose with a reading measure; heading anchors; task lists; math loaded only when a document contains it; a per-language fence hook so diagrams and playgrounds plug in. From chatgpt-index (built in ui-v2 2026-12-21, with the fence hook as `fences`, and `linkRel`): `remarkPlugins` and `rehypePlugins` seams (ui-v2 fixes `remark-gfm` only, so math cannot plug in); a link `rel` that can carry `nofollow` for untrusted text (ui-v2 sets `noreferrer`; `renderLink` can override it today). | donor-braisenly-design, mdeditor, blogg, chatgpt-index | 8 | M |
| 3 | Motion tokens | Reduced-motion collapse in the token layer; named easings, springs (`linear()`), delays and stagger steps | donor-braisenly-design, donor-design-system, donor-braisenly-ui | 7 | S |
| 4 | Theme controller and `ThemeToggle` | Family as a first-class axis with a family switcher; a visible `system` state; announcement of a mode change; opt-in animated reveal; colour roles registered with `@property` so changes interpolate | donor-braisenly-design, donor-design-system, donor-braisenly-ui, mdeditor | 7 | M |
| 5 | Syntax colour vocabulary | `code-token-*` roles mapped from the family, replacing the script-held highlighter palette | donor-braisenly-design, blogg | 7 | S |
| 6 | `CopyButton` | Success and failure announcements; a failure state; custom icon. From chatgpt-index (built in ui-v2 2026-12-21 as `insecureFallback`): a default copy that works on a plain-HTTP origin. `navigator.clipboard` exists only in a secure context, so the default `onCopy` fails on every `http://adagio.local` app; chatgpt-index falls back to `document.execCommand('copy')` on a hidden textarea | donor-braisenly-ui, mdeditor, chatgpt-index | 6 | S |
| 7 | `FileList` | Single-file chip with a download lifecycle (starting, scanning, saved, failed) | Merlyn | 6 | S |
| 8 | `McpServerList` (moves to `ai`) | A slot for remediation text on a row; this was lost in Merlyn's migration | Merlyn | 6 | S |
| 9 | `ThemeEditorPanel` | Undo and redo through a command reducer | donor-braisenly-design | 6 | M |
| 10 | `IconButton` | Size tokens and an on-overlay variant | mdeditor | 6 | S |
| 11 | Settings rows and fields | Grouped rows and locked-on toggles; a `tabpanel` part so settings tabs are wired correctly (or fold `ScrollableTabStrip` into `Tabs`) | Merlyn | 5 | S |
| 12 | `SegmentedControl` | A spaced look and a way to show a stored value outside the presets, which removes Merlyn's last native `ButtonGroup` uses | Merlyn | 5 | S |
| 13 | `Button` | `loading` state | donor-braisenly-ui | 4 | S |
| 14 | `useReadlineKeys` | Additional bindings | donor-design-system | 5 | S |
| 15 | Sidebar (open pull request #21) | Visual features and a keyboard-operable resize rail from the donor projects. **Moved to `@abmex/ui-v2` 2026-12-26** as `Sidebar` (branch `feat/ui-v2-sidebar`), from `@abmex/ui`, with opt-in infinite scroll | donor-design-system, donor-braisenly-design | 5 | M |
| 16 | Component demo | Merlyn's catalogue of 59 previews as the seed for stories. **Covered 2026-12-07** by the Storybook in `apps/storybook` (pull request #33): every export has stories written from the system's own tests and props; the previews were evidence for realistic props only and none was copied | Merlyn | 5 | M |

## Wave 2: imports

New components. Each is a class 2 change and needs a proposal.

| # | New component | What it is | Donor projects | Rating | Effort | Fills |
|---|---|---|---|---|---|---|
| 1 | `Announcer` and `useAnnounce` | One shared live region. Replaces four hand-written `aria-live` spots and is what the styleguide's announcement rule relies on. Do this first. | donor-braisenly-ui | 7 | S | F2, F6 |
| 2 | `SideSheet` | Resizable side panel with a width hook; the system has only a centred modal and a fixed-width drawer | Merlyn | 8 | M | H2, H7 |
| 3 | `CodePlayground` | Live editor and preview (Sandpack) with reload, copy and line-number actions, built from system parts; dependency guessing hardened, versions pinned, framework couplings removed. Its bundler loads from a third-party CDN, and the audit reports the Sandpack package was last published about two years ago (not re-checked by the lead); both need a decision before adoption. | blogg, donor-design-system | 8 | L | H10 |
| 4 | `MermaidDiagram` | Built in ui-v2 2026-12-21 (`@abmex/ui-v2/MermaidDiagram`). Lazy diagram renderer plugged into the Markdown fence hook; dark-mode detection fixed. From chatgpt-index (a port of mdeditor's, live-verified in its demo runs): parse before render; on a parse failure the source is shown as a CodeBlock; an accessible `figure` whose description is the source; a re-render when the mode changes, because mermaid bakes colours into the SVG; mermaid handed a resolved font stack, because `var(--font-sans)` does not resolve in mermaid's label measurement and every `foreignObject` label came out clipped. For the system: watch `data-mode`, not chatgpt-index's `data-theme`; `securityLevel` as a prop defaulting to `strict` (chatgpt-index opts into `loose` for its own single-user archive); its own subpath | donor-braisenly-design, mdeditor, chatgpt-index | 8 | M | H10 |
| 5 | `MediaFrame` and `ZoomViewport` | Inline media that expands to a modal with copy actions; pan and zoom viewport | mdeditor | 8 | M | H4 |
| 6 | `useCopyAction`, media clipboard hooks | Copy with state and error handling for text and media | mdeditor | 7 | S | — |
| 7 | `Tabs.New` over a generic `Menu` and split button | New-tab control with a menu of kinds | mdeditor | 7 | M | H2 |
| 8 | Markdown math | Normalisation and lazy KaTeX. From chatgpt-index: `\( \)` and `\[ \]` rewritten to `$` and `$$` with code spans and fences left alone (shell regexes also use `\(`), and a `hasMath` gate so KaTeX loads only for a message that has math (about 30 of 12,824 archive messages) | donor-braisenly-design, mdeditor, chatgpt-index | 7 | S | — |
| 9 | Layer tokens | The z-index role scale | mdeditor | 6 | S | T2 |
| 10 | `InlineEdit` | Click-to-edit text; logic from the system's conversation rename, API shape from the donor item | donor-braisenly-ui | 6 | S | C4 |
| 11 | `Combobox` | Inline-results combobox. Check first whether the engine's ComboBox already covers it. **Imported 2026-12-13** as `SearchComboBox` in `@abmex/ui-v2` (branch `feat/ui-v2-search-combobox`): the engine's ComboBox is popover-only, so the inline pattern is Autocomplete over the ABMEX SearchField and ListBox; first consumer is chatgpt-index's sidebar search | donor-braisenly-design | 6 | M | H1 |
| 12 | `Dropzone`, `CircularProgress` | Tested in the donor project | donor-design-system | 6 | S | H5, H8 |
| 13 | Stories with an accessibility addon | Storybook setup with automated accessibility checks and a theme workbench. **Shipped 2026-12-07** as `apps/storybook` (pull request #33): Storybook 11 with `@storybook/addon-a11y` on every story, mode and family toolbars, token pages and a theme workbench. The automated scan as a gate (CF-16) is still open | donor-design-system | 6 | M | A6, G2 |
| 14 | `TurnStats`, tool-part renderer registry | For `@abmex/ai`; the first exists today only in dead code in Merlyn | Merlyn | 6 | S | D2 |
| 15 | Glass surface tokens | Blur, tint and border with fallbacks for missing `backdrop-filter` and reduced transparency; a candidate for the reserved style axis | donor-braisenly-ui | 5 | S | — |
| 16 | `Stepper`, `SaveState`, `InlineCode`, `ReloadScope`, typed token-name union | Small pieces; `Stepper` is a rewrite, the donor item has about ten defects | donor-braisenly-ui, Merlyn, blogg, donor-design-system | 5 | S each | H5, H9 |
| 17 | `ProgressiveBlur`, splitter handle | Low priority | blogg, donor-braisenly-ui | 3–4 | S | — |
| 18 | `HighlightedText` | Renders a server snippet's highlight markers (`<b>…</b>` by default, configurable) as `<mark>` text without HTML injection. **Imported 2026-12-21** into `@abmex/ui-v2` (branch `feat/ui-v2-search-result-card`) from chatgpt-index's `Highlight` | chatgpt-index | 7 | S | H1 |
| 19 | `SearchResultCard` | Compound search hit: `Header`, `Marker`, `Title`, `Score`, `Snippet`, `Meta`, `MetaItem`, with compact and verbose density. **Imported 2026-12-21** into `@abmex/ui-v2` (branch `feat/ui-v2-search-result-card`) from chatgpt-index's `MessageCard`; chatgpt-index then deletes its copies | chatgpt-index | 7 | M | H1 |
| 20 | `CEVSearch`, `useCEVSearch`, `InlineAlert` | Composed search-as-you-type over an injected client, with `inline` and `modal` presentations, a mode switch, recent queries, a degraded notice and an error with Retry; the hook holds the debounce, one request at a time and stale-while-loading. `InlineAlert` is the in-flow notice both needed and the system lacked. **Imported 2026-12-21** into `@abmex/ui-v2` (branch `feat/shared-search`) from claude-export-viewer's `SearchModal` and chatgpt-index's `SearchBox`; both apps then delete their copies. The non-visual contract, clients, score formatting, reciprocal rank fusion and mode dispatch are the new package `@abmex/search` | claude-export-viewer, chatgpt-index | 8 | M | H1 |

## Gaps no donor project fills

The gap assessment's two highest-rated missing categories have no good donor item, because every donor project's version is a thin wrapper over a library the system already depends on:

- **Form fields** (text field, text area, checkbox, radio group, switch, select, number field, field wiring for label, description and error). GAP-H1.
- **Overlays** (dialog, popover, tooltip, menu, toast, confirm). GAP-H2.

These are built here on the engine under the system's own contract, as the spec's section 0.3 describes. Form fields, Braisenly package (`@braisenly/ui` 0.4.2): owner decision 2026-12-20 places them in `@abmex/ui-v2`, not in frozen v1 `@abmex/ui` (PR #32 closed unmerged; its branch is kept as tag `archive/2026-12-20/feat-intake-form-components`). Donor to ui-v2: `Input` and `LabeledInput` → `TextField` with `Label`, `Input`, `Description`, `FieldError`; `IconInput` → `Group` around `Input` and an `Icon`; `Textarea` → `TextArea` (or `TextField` with `TextArea`); `Label` → `Label` (its error look is the field's invalid state); `Select` → `Select`; `Checkbox` → `Checkbox`; `Switch` → `Switch`; `RadioGroup` → `RadioGroup`; `Slider` → `Slider` (`showValue` is `SliderOutput`); number field → `NumberField`; `FormSection` → `FormSection` (new, a `<fieldset>` with `Title`, `Description`, `Content`, `Actions`). The donor `size` props have no ui-v2 counterpart; sizes are set with `className`. mdeditor rebuilt several of them on a different library because the system's root entry pulls in the engine for everything; per-component entries (CF-32) are the fix, and they come before these components.

## Declined, by pattern

Individual declined items and reasons are in each project's candidates note. The recurring reasons:

| Pattern | Examples | Why |
|---|---|---|
| Thin wrappers over the engine | 20 wrappers in donor-braisenly-design; Button, Card, Input, Modal, Tooltip in donor-braisenly-ui | The system already has the engine; the wrappers hide its parts |
| A weaker second implementation | Donor Tabs, Button, ThemeToggle, theme transition | The system's version is better; "one of each" |
| Unfinished or never committed | donor-braisenly-ui's uncommitted components and decorators | Not viable as source; ideas recorded where useful |
| Bound to one app | Renderers, workspace shells, extension plumbing, storage adapters | Stays in the app |
| Dead code | Files with no importer in mdeditor and Merlyn | Delete in the donor project |
| Token schemes that break the rules | Palettes named `light-*` and `dark-*`; a type scale that redefines Tailwind's stock names; a "DTCG" file that is not valid DTCG | Would import the fault; the lesson is recorded as a rule in `TOKENS.md` |

## Execution plan

Set by the owner on 2026-12-03. The sprint goal is to extract and consolidate: every donor item of value ends up in the system, the donor design systems are deleted, and the contributing apps stay and consume the system.

| Phase | Scope | Done when |
|---|---|---|
| 1a | The Braisenly package: `@braisenly/ui` with `@braisenly/design-tokens`, built from donor-design-system. Compare it with `@abmex/ui` and `@abmex/themes` export by export: what the two did in step, where they diverge, and which approach is better in each case. Carry over what the Braisenly package offers. | Every export has a disposition; imports and contributions have shipped in a release; every consumer of the Braisenly package is on `@abmex/*`; the package is deprecated on npm and removed from the registry where npm allows |
| 1b | Everything else of value in the three donor design systems, outside the Braisenly package: components, hooks, design tokens, motion tokens, tooling | Every remaining row for the three donor design systems in this document is closed |
| 1c | Delete the three donor design system repositories | Repositories deleted on GitHub and locally |
| 2 | Donor items in the contributing apps (blogg, Merlyn, mdeditor) | Each app's rows are closed and its local copies are deleted; the app stays |

Known consumers of the Braisenly package on largo, found 2026-12-03 by searching `package.json` files: `labsupapg` (three checkouts, by absolute file path into the donor-design-system folder), `shad-next` (relative file path), `tan` and `portfolio_proto` (npm, 0.3.1). blogg and mdeditor each carry a workspace package of the same name. This list is the migration list for phase 1a and is not yet verified as complete.

The diagram below orders the work inside the phases.

## Suggested order

```mermaid
flowchart TD
  D[Owner rulings D1 to D4] --> S0[Step 0: fix destination defects]
  S0 --> E[Per-component entries and manifests for shipped components]
  E --> A[Announcer]
  A --> W1[Wave 1: CodeBlock, MarkdownRenderer, CopyButton, tokens, theme controller]
  W1 --> AI[Create the ai package and move AI-domain components]
  W1 --> W2[Wave 2 imports: SideSheet, Mermaid, media, CodePlayground]
  E --> F[Form fields and overlays on the engine]
  W2 --> M[Consumers migrate and donor copies are deleted]
  F --> M
```

Step 0 and the ratchet work need no ruling and can start now. Everything that changes a contract waits for D1.

## Owner rulings on donor items

- 2026-12-06: the `forest` and `ocean` families of `@braisenly/design-tokens` are declined. They are not carried into the system.
- 2026-12-06: general-purpose components the Braisenly package has and the system lacks are rebuilt as compounds over the styled layer under [`docs/decisions/base-library.md`](../decisions/base-library.md); the donor source supplies the contract and the look, not the code. The export-by-export comparison is in the knowledge base note `projects/shared-design-system/phase-1a-braisenly-package-vs-abmex-export-comparison-2026-12-06`.
- 2026-12-21: the owner directed that the generic search component lives in `@abmex/ui-v2` and that chatgpt-index removes its native copies and imports it. Dispositions: `Highlight` becomes `HighlightedText` (Wave 2 row 18); `MessageCard` becomes `SearchResultCard` (row 19); `ModeToggle` is declined as a new component because `ToggleButtonGroup` with `TooltipTrigger` already covers it (a test in `ToggleButtonGroup.test.tsx` shows the pattern), so chatgpt-index composes those instead.
- 2026-12-21: on the owner's direction, a disposition pass over chatgpt-index's remaining renderers (`CodeBlock`, `Markdown`, `MarkdownMath`, `MermaidDiagram`) against `@abmex/ui-v2`. Nothing new to import: each already has a row, and the rows above now name chatgpt-index as a donor (Wave 1 rows 1, 2 and 6; Wave 2 rows 4 and 8). chatgpt-index adopts the ui-v2 `CodeBlock` and `MarkdownRenderer` once those contributions land, and keeps local what is bound to its data: dropping ChatGPT citation markers and its editorial heading styles. Its app shells (`AppShell`, `AppSidebar`, the import and embedding dashboards, `GraphCanvas`) stay in the app. `MessageBubble` is a conversation part; if it is extracted, it goes to `@abmex/ai` under the placement rule.
- 2026-12-21: where a donor item overlaps an existing component, its functionality is built into that component as additive, optional functionality. Defaults do not change and no second component is created.
- 2026-12-21: the owner directed that the search component set and its logic are shared by claude-export-viewer and chatgpt-index: one component set in `@abmex/ui-v2` with inline and modal variants, the logic in a new package `@abmex/search`, existing primitives reused and missing ones added. Dispositions: CEV `SearchModal` and chatgpt-index `SearchBox` become `CEVSearch` and `useCEVSearch` (Wave 2 row 20); the missing in-flow notice becomes `InlineAlert`; retrieval SQL stays in each app. The owner also ruled that components that come from claude-export-viewer carry a `CEV` prefix: see [`docs/decisions/cev-prefix.md`](../decisions/cev-prefix.md).
