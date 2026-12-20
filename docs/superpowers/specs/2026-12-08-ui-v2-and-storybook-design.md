# `@abmex/ui-v2`, `@abmex/ai` and the Storybook rebuild: design

Status: approved by the owner with changes, 2026-12-08 (Styleguide, KbNote and kb proxy dropped; three ABMEX groups; contract work first). Implementation agent: Claude Opus. Onboard first: `docs/governance/ONBOARDING.md`.

## Intent

The Storybook shipped in 0.15.0 shows React Aria next to ABMEX, but ABMEX's component set is still the chat and settings pieces extracted from Merlyn. The owner wants the system to become what the rulings already say it is:

- **`@abmex/ui`** holds the primitives: one ABMEX component for every React Aria Components (RAC) component, built on a Base Component Contract that wraps RAC.
- **`@abmex/ai`** holds the composed components (chat, composer, conversations, settings, status and the rest of what the ABMEX group shows today), built only from `@abmex/ui` parts (kb SSoT hub, decision 3, 2026-10-10).
- Storybook shows `@abmex/ui` (v1), `@abmex/ui-v2` and `@abmex/ai` as three groups under ABMEX, generates controls for everything, and sizes everything in rem.

## Owner rulings this design rests on (2026-12-07 and 2026-12-08)

1. **No breaking change during the build-out.** The new primitives are built in a new package, **`@abmex/ui-v2`**. The existing `@abmex/ui` stays untouched and keeps shipping for Merlyn and other consumers. At **cutover**, when the separation and build-out are finished, `ui-v2` becomes `@abmex/ui` by dropping the suffix. That cutover is the one breaking release.
2. **Contract first, then the components, in one plan.** The Base Component Contract is rewritten wholesale to wrap RAC base components (recorded on the kb contract note), then the components are built on it.
3. **Sizes in rem, same computed values at a 16px root.** No fluid `clamp()` yet; clamping by device size comes later (recorded on the blackboard).
4. **No Styleguide section, no KbNote component, no kb loader or proxy** (owner, 2026-12-08; supersedes the 2026-12-07 request).
5. **Storybook groups under ABMEX:** `UI` (`@abmex/ui` v1 as it ships today), `UI-v2` (`@abmex/ui-v2`) and `AI` (`@abmex/ai`), beside Tokens and Theme.
6. **First task after this design: refine the Composable Compound Components (CCC) model and the Base Component Contract so they layer on top of React Aria, then rewrite the base `ui-v2` components to conform.**

## Goals

- G1. Every story in both groups has controls (docgen).
- G2. Every size the system defines or uses is in rem: tokens in `@abmex/themes`, and every literal px in `ui-v2`, `ai` and the Storybook app.
- G4. Base Component Contract rev 1.0, written on RAC, with its foundation code in `ui-v2`.
- G5. `@abmex/ui-v2` has one component per RAC component, each with manifest, tests and stories.
- G6. `@abmex/ai` holds every composed component now in the ABMEX group, rebuilt on `ui-v2` parts.
- G7. Storybook groups: React Aria; ABMEX/Tokens, ABMEX/Theme, ABMEX/UI (v1), ABMEX/UI-v2, ABMEX/AI.

## Non-goals

- The cutover release itself (renaming `ui-v2` to `ui`, retiring v1, migrating Merlyn). It happens on the owner's word after G1 to G7 are done.
- Fluid `clamp()` sizing (ruled for later).
- Changing `@abmex/ui` v1 in any way other than what G2 forces through shared tokens.

## Anti-goals (failure even if it "works")

- Any consumer of `@abmex/ui` v1 breaks before cutover.
- A `ui-v2` component that does not wrap a RAC component where RAC has one (principle 6, ruling D9).
- An `ai` component that renders intrinsic interactive markup where a `ui-v2` part exists (CF-03).

## Constraints and existing state

- `development` @ `2c83443` (0.15.0). Open PR #8 `feat/ai-persistence` creates `packages/ai` as `@abmex/ai` 0.1.0 with persistence code (event catalogue, client, react hooks, gateway); versioned outside the `ui`/`themes` lockstep. G6 builds on that package. **This plan starts after #8 merges** and rebases on it; until then only phases A and B, which do not touch `packages/ai`, run.
- Four intake branches carry donor components for v1 (`feat/intake-form-components` #32, `feat/sidebar` #30, display, overlays). Their behaviour is evidence for the matching `ui-v2` components; their code targets v1 and is not merged into `ui-v2`.
- Governance gates apply to new packages: ratchet (`scripts/check-governance.mjs`), placement (CF-20), vocabulary (CF-04), provider-free render (CF-27), story floor (CF-18). `GOVERNANCE.md` decision D2 is answered by this design: `ai` exists (#8), and composed components move there via `ui-v2`, not by moving v1 code.
- adagio's sshd is unreachable today (port 22 closed; the Storybook container still serves). Deploys through `docker --context adagio-ssh` wait for it.
- Storybook 11.0.3. Docgen today is the default `react-docgen`; Storybook 11 supports `typescript.reactDocgen: 'react-docgen-typescript'` (Context7, v11.0.2 docs).

## Approaches considered

- **Chosen: new `ui-v2` package, `ai` rebuilt on it, v1 frozen.** Matches ruling 1 exactly: nothing breaks, the final shape exists in parallel, cutover is a rename.
- Move components out of `@abmex/ui` into `@abmex/ai` now: breaks Merlyn immediately. Rejected by ruling 1.
- Rebuild primitives inside `@abmex/ui` next to the old ones: two Buttons in one package (principle 6) and no clean cutover. Rejected.

## Design

### Packages

```mermaid
graph LR
  themes["@abmex/themes (rem tokens)"]
  ui1["@abmex/ui v1 (frozen until cutover)"]
  ui2["@abmex/ui-v2 (RAC primitives, contract 1.0)"]
  ai["@abmex/ai (persistence from #8 + composed components)"]
  sb["apps/storybook (private)"]
  ui1 --> themes
  ui2 --> themes
  ai --> ui2
  sb --> ui2
  sb --> ai
  sb --> ui1
```

- `packages/ui-v2`, npm name `@abmex/ui-v2`, versioned in lockstep with `ui` and `themes` (same three-number version). Its folder layout follows `STYLEGUIDE.md` section 1 from the first commit: one folder per component under `src/components/<Name>/` with `<Name>.tsx`, `.manifest.json`, `.test.tsx`, `.stories.tsx`, `index.ts`; no `primitives/` or other rank folders.
- `react-aria-components` becomes a direct dependency of `ui-v2` at an exact version. HeroUI is not used in `ui-v2` (ruling D9: RAC is the base, HeroUI is replaceable); the `heroui-import` ratchet extends to `ui-v2` with baseline 0.
- `@abmex/ai` keeps its own version line from #8. Composed components land under `packages/ai/src/components/<Name>/`, same layout. `ai` depends on `ui-v2` only, never on v1.

### Order

Phase C (contract) runs first, then the base `ui-v2` components are rewritten to conform (phase D), with phases A and B alongside. Phase E follows PR #8.

### Phase A: Storybook foundations (no package changes)

1. **Docgen.** `main.ts`: `typescript.reactDocgen: 'react-docgen-typescript'` with `shouldExtractLiteralValuesFromEnum` and a `propFilter` that keeps the system's own props and drops `node_modules` props except RAC's public props on wrapped components. `preview.tsx`: `tags: ['autodocs']`, so every ABMEX component gets a Docs page.
2. **Controls on every story.** Component stories get controls from docgen. Stories with no component (token, theme, hook harness, Styleguide pages) declare `args`/`argTypes` for what they show: token pages filter by category and pick a specimen text; theme pages pick mode and family per pane; hook harnesses expose the hook's inputs. Acceptance: no story in the index shows "This story has no controls".
3. **Groups.** Titles become `React Aria/…`, `ABMEX/Tokens/…`, `ABMEX/Theme/…`, `ABMEX/UI/…` (v1 stories, unchanged content), `ABMEX/UI-v2/…` and `ABMEX/AI/…`. v1 stories stay under `ABMEX/UI` until cutover; `ui-v2` and `ai` stories fill their groups as components land.

### Phase B: rem everywhere

- `@abmex/themes`: the build (`packages/themes/src/phosphor/build/`, `generate-platforms.mjs`, `tokens.json`, `scale.tokens.json`, `phosphor.tailwind.css`) emits rem for every length: type sizes and line heights, spacing, radius, border and ring widths, tab geometry, shadows' offsets and blurs, motion distances in keyframes. 16px = 1rem; computed values are unchanged at a 16px root. Native platform outputs (Swift) keep points.
- Checks: a test asserts no `px` length in the built CSS except `0px`-equivalents and documented exceptions (hairlines stay `1px`; the builder records each exception in `TOKENS.md`); `ui` v1's 11 arbitrary `[Npx]` Tailwind values convert to rem; package CSS tests still pass with byte-identical computed values checked in headless Chrome at a 16px root.
- Fluid clamping is out of scope (ruling 3).

### Phase C: Base Component Contract 1.0

- Rewritten from scratch on RAC: what an ABMEX component adds on top of a RAC component (token styling, `data-slot` parts, `className`/`style` as RAC's string-or-function forms, `unstyled`, `slots`/`slotProps` per ruling D1, render-prop children from RAC, ref to the primary focusable, defaults provider), what it must not do (re-implement RAC behaviour, hide RAC props), and how compounds pass RAC context through parts.
- Deliverables: the kb note rewritten (accumulating its history section, not erasing it), `docs/decisions/` entry, the foundation code in `packages/ui-v2/src/contract/`, and an updated `specification/SPEC.md` where rows change. Prototype: `Disclosure`, the spec's existing prototype, rebuilt on contract 1.0.
- This is a class 3 change by `GOVERNANCE.md`; the owner approves the contract text before phase D starts.

### Phase D: `ui-v2` components

- One component per RAC component (the 52 in the vendored kit is the checklist; RAC 1.23.0's export list is authoritative). Order: what `ai` needs first (Button, TextField, TextArea, Tabs, Menu, Select, Dialog, Popover, Tooltip, ListBox, GridList, Switch, Checkbox, Disclosure), then the rest.
- Each ships its manifest, unit and keyboard tests, axe scan in both modes, and stories with controls per option plus two compositions (principle 8). Intake-branch donor items for the same component are read as behaviour evidence (principle 10) and listed in the manifest's parity notes.

### Phase E: `ai` composed components

- Every component in today's ABMEX group, rebuilt in `packages/ai/src/components/` from `ui-v2` parts, same public props where they are sound, AI-lexicon names kept. Each replaces its v1 story under `ABMEX/AI`. The persistence code from #8 stays where it is; components take data through props and do not import it (plumbing stays behind the seams of CF-21).

### Verification (each phase)

- `pnpm check` before every commit; new packages wired into it.
- Story-index count checks: every `ui-v2` export has an `ABMEX/UI-v2` entry; every composed component has an `ABMEX/AI` entry; zero stories without controls.
- Live run in the owner's Chrome by clicks and keys, both groups, both modes and families, console clean, recorded in the kb run ledger; adagio container redeployed once sshd is back.

## Calls made by the lead (check these)

- **`ui-v2` is published to npm during the build-out**, in lockstep with `ui` and `themes`, because `@abmex/ai` (published since #8) depends on it. `publish.yml`, `scripts/create-tags-and-releases.mjs` and the release records learn the new package in phase A. At cutover, `ai`'s dependency moves from `ui-v2` to `ui`.
- **Placement of today's components** follows the existing placement rule (`STYLEGUIDE.md` section 1, CF-20), not a blanket move: AI lexicon or AI wiring goes to `ai`; everything generic (Button, IconButton, Icon, Text, Tabs, ButtonGroup, SegmentedControl, the layout containers, CodeBlock, CopyButton, StatusDot, ErrorBoundary, ThemeToggle, ThemeEditor, ColorSystem, MarkdownRenderer and the generic hooks) goes to `ui-v2`. G5's one-per-RAC-component list is the floor for `ui-v2`, not its limit. Confirmed by the owner 2026-12-08.
- **Rem reaches the vendored React Aria kit at build time.** The existing `abmex-react-aria-kit-layer` transform in `main.ts` also rewrites the kit's px lengths to rem, so the vendored files stay unedited and `PROVENANCE.md` stays true. The kit's stories already get controls from docgen; the zero-no-controls check covers them too.
- **Shared tokens go to rem now** (owner ruling 3). Merlyn renders in its own extension pages at the browser's root size, so values are unchanged for it at the default 16px; a user who changed the browser's font size will see the system scale with it, which is the intent.
- **Release slicing:** one pull request per phase (A, B, C), phase D in batches of about eight components, phase E in batches by family. Each merge is a MINOR release on `development` with its CHANGELOG entry and the four release records.

## Left to the builder

File-level structure inside each phase, story wording, the exact `propFilter`, MCP session handling details in the loader, which `px` hairlines stay as exceptions (each recorded), and the order of components after the first fourteen.

## Open owner decisions this design raises

None beyond approval of this document. The contract text (phase C) comes back for approval before phase D, as `GOVERNANCE.md` requires for a class 3 change.
