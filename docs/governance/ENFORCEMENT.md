# Enforcement

The register of every rule that has, or should have, a mechanical check: what enforces it, where it runs, and whether it runs today. This document states facts and is updated in the same pull request as any gate change. A rule that is not in this register with status "runs" is advice.

State as of 2026-12-03, after the pull request that added this folder.

## Where checks run

| Place | Trigger | What runs |
|---|---|---|
| `.github/workflows/ci.yml` (new) | Pull request into `development` or `main`; push to `development` | `pnpm check`; Storybook release receipt (skipped on drafts, since 2026-12-21) |
| `.github/workflows/publish.yml` | Push to `main`; release published; manual | Storybook release receipt, `pnpm check`, lockstep version check, trunk version shape, publish |
| Local, before every commit | Release protocol step 4 | `pnpm check` |
| Local, every commit (`.githooks`, wired by `pnpm install`) | Org version SSoT, 2026-12-19 | `pre-commit`: `git_build_stamp.py` writes build N into every package version except the frozen `@abmex/ui`; `post-commit`: appends `N · <subject>` to `CHANGELOG.md` |
| Local, before a release that changes visuals | Release protocol | `pnpm test:browser`, live proof in the consumer app |

`pnpm check` is, in order: governance ratchet, build (which runs the token generator and its contrast gate), typecheck, unit tests and spec checks (vitest), package CSS test, public type tests, token generator suite.

There is no pre-commit hook, and none is proposed: CI on every pull request is the gate, and a hook that can be skipped adds a second place to maintain.

## Gates that run

| Gate | Enforces | Scope today |
|---|---|---|
| `scripts/check-governance.mjs` (ratchet, new) | No rank-vocabulary folder; no exported `Base*`; no raw colour literal in `packages/ui/src` and `packages/ui-v2/src`; no text under 11px (arbitrary sizes counted in px or rem, since 2026-12-08); no consumer name in source; HeroUI import count (`ui` and `ui-v2`); no `px` length in `packages/ui-v2/src` (`px-length`, rem ruling 2026-12-07); no text in `--warning`, which is a fill: warning text is `--warning-soft-fg` (`warning-as-text`, 2026-12-24) | All of `packages/*/src`. Existing violations are counted in `scripts/governance-baseline.json` and may only decrease. `ui-v2` starts at zero on every rule. |
| Freeze of `packages/ui`, in `scripts/check-governance.mjs` (new 2026-12-27) | `@abmex/ui` is frozen: the git tree of `packages/ui` equals the one written in the script, and nothing there is uncommitted. `--update` does not touch it; only the owner lifts the freeze. The package is `private`, so no publish can take it | Every tracked file under `packages/ui` |
| Token generator, `build.py` | One name per colour identity; every role has an identity; identities stable across families; contrast at least 4.5:1 for every audited pair | Phosphor and CEV |
| Generator suite, `test_build.py` (restored) | Committed token CSS equals generator output; CEV defines every Phosphor role; nested-scope selectors are emitted; the type scale in `tokens.json` equals the CSS, content text is 0.875rem and monospace 0.75rem | Phosphor and CEV |
| `scripts/check_packed_packages.py` (in `pnpm check`, new 2026-12-19) | Packed `@abmex/ui-v2` depends on the packed `@abmex/themes` version; every `@abmex/themes/<path>` ui-v2 imports resolves to a file in the packed themes; every CSS file under `packages/themes/src/{phosphor,cev}` is in the packed dist. Negative check: against npm `@abmex/themes@1.0.0` it fails 4 ways (range, `react-aria.tailwind.css`, `scale.css`, `cev.tokens.css`) | `@abmex/themes` and `@abmex/ui-v2` as `pnpm pack` builds them |
| `scripts/storybook_release.py --check` (`pnpm check:storybook-release`, new 2026-12-21) | The [Storybook step](GOVERNANCE.md#the-storybook-step): the committed receipt `apps/storybook/storybook-release.json`, written only after the live site was checked, matches a fingerprint of everything a Storybook build reads. CI cannot reach the live site, so it checks the receipt; `--verify` checks the site itself from the LAN | `packages/*/src`, `apps/storybook`, `docs/governance`, `docs/decisions`, `pnpm-lock.yaml`; unit tests excluded |
| Story coverage from real exports (new 2026-12-21): `tests/components/story-coverage.test.ts` for `@abmex/ui`, `packages/ai/src/components/coverage.test.ts` for `@abmex/ai` (vitest, in `pnpm test`) | Every exported component and hook is shown by a story; a new export without one fails. Found on the first run: `Sidebar`, `IconLabel`, `usePersistentState` and five more, now covered | `@abmex/ui`, `@abmex/ai`; `@abmex/ui-v2` has its own story index check below |
| `generate-platforms.mjs` | Motion tokens are valid; spacing and radius formats are valid | Themes |
| Spec checks `specification/checks/` | CF-01 manifest, CF-02 anatomy, CF-04 vocabulary, CF-05 dot-notation exports, CF-15 orphan-part error, CF-25 server render equals hydrated, CF-27 provider-free, CF-32 entry scaffold | **The `Disclosure` prototype only.** No shipped component is under these checks yet. |
| `packages/ui-v2/src/**/*.test.{ts,tsx}` (vitest, in `pnpm test`) | Every `ui-v2` manifest passes the spec schema, names its folder, and declares composition truthfully (atom composes nothing; compound imports what it lists). Per component: no-provider render with one element per manifest part, dot-notation export, RAC props passed through, keyboard map (Tab in, Enter and Space, Tab out), refs, orphan-part error, `unstyled` | Every `@abmex/ui-v2` component folder (Base Component Contract 1.0, approved 2026-12-08): manifests, anatomy (one element per part, `abmex-*` class on each, no `react-aria-*` class), RAC context consumption, keyboard, refs, orphan parts. Folders that only re-export an element-less RAC component are checked to re-export RAC and nothing else; a hook such a folder keeps for compatibility (`Autocomplete`'s `useFilter`, `I18nProvider`'s `useLocale`) must come from that hook's folder, which itself re-exports React Aria (negative test included). Since 2026-12-12 such a folder holds `index.ts` and story modules only, and must hold its root story module `<Name>.stories.tsx` titled `ABMEX/UI-v2/<Name>` (everything ui-v2 exports is visible in Storybook), unless every value it exports has nothing to render and is shown on the docs page `ABMEX/UI-v2/Contexts and utilities` (a context, or a name its Utilities list heads); a component module, a test or a mis-titled story fails (negative test included). `parts-coverage.test.ts`: every RAC component export has a story of its name or a recorded reason, and a reason for a name the ui-v2 root exports fails (negative test included). |
| `packages/ui-v2/src/contract/stories.test.tsx` (vitest, in `pnpm test`) | Story index: every component folder (with a manifest, or an element-less RAC re-export) has a story file titled `ABMEX/UI-v2/<Folder>` (`ABMEX/UI-v2/Experimental/<Folder>` for an alpha component in `src/experimental`) with at least one story, and the manifest's `stories` names that title; every part the folder exports has a child story module `ABMEX/UI-v2/<Folder>/<Part>` whose component is that part. Hooks: every `src/hooks/<hookName>/` folder has a story module titled `ABMEX/UI-v2/Hooks/<hookName>`, its hook is exported from the package root through exactly one aggregate `src/hooks/<group>.ts` the root re-exports (negative test included). Part docs (since 2026-12-12): every part's docgen shim (`contract/__tests__/parts/`) names the `abmex-*` identity class the part applies, as the `@default` of its `className`, or says the part renders no element; the class named must be in the DOM of the part's own stories, and each part whose element a static render cannot show is listed with its reason (negative test included). CF-16 floor: axe-core 4.14.1 runs over every story, once styled and once with `unstyled` on every ABMEX component; a negative test proves the scan fails an unnamed button | Every `@abmex/ui-v2` story. Rules off: `color-contrast` (jsdom computes no colour; contrast is the token generator's build gate), and the page-level rules `region`, `landmark-one-main`, `page-has-heading-one` (a story is a fragment, not a page). |
| `packages/ui-v2/src/contract/ssr.test.tsx` (vitest, in `pnpm test`) | CF-25 per story: `renderToString`, then `hydrateRoot`, with no console error, and the hydrated DOM equals the static HTML. Each attribute RAC changes after hydration is declared with exact static and hydrated values and a reason; an undeclared difference fails the story, a declaration no story exercises fails the suite, and a negative test proves an undeclared late attribute is reported | Every `@abmex/ui-v2` story. Style is compared as parsed declarations and React's comment separators are ignored (serialisation, not content). |
| Unit tests `tests/components/` | Component behaviour | 25 files, 215 tests passing on 2026-12-03; the destination audit counts about 29 exported components with no test that imports them |
| `tests/package-css.test.mjs` | Family exports are built; metadata matches the package and contract revision; built theme CSS has no px length except the exceptions listed in [TOKENS.md](TOKENS.md) ("Units"), and `@abmex/ui` source has no literal px length (since 2026-12-08) | Packages |
| Type tests (`tests/package-types.ts`, `packages/ui/type-tests/foundation.tsx` restored) | Public type surface compiles under strict; Base Component Contract types | Packages |
| `publish.yml` version checks | `@abmex/themes` and `@abmex/ui-v2` share a version; trunk versions are exactly three numbers | Publish only |

`pnpm typecheck` also type-checks every story file and the Storybook app (`apps/storybook`, since 2026-12-07). Not in `pnpm check`, run by hand: `pnpm build-storybook`, `pnpm test:storybook` (builds the static site, then opens every story in headless Chrome and fails on any whose Controls panel reads "This story has no controls", or whose Code panel shows no real snippet: missing, empty, "No code available", `<Story />`, an empty fragment, `[object Object]`, a minified no-op function, an unresolved component name, or more than 120 lines without a `parameters.longSnippet` reason; negative fixtures (Code panel disabled; an unexplained long snippet) must fail it; since 2026-12-08; it also reads the components manifest behind the Docs tables and the Storybook MCP docs tools, and fails when an `@abmex/ui-v2` component documents a `react-aria-*` default or a `className` default that is not its `abmex-*` identity class (OD-6), with inline negative fixtures; since 2026-12-09; it also fails an unformatted snippet (JSX attributes run together, or a line over 100 characters holding two or more attributes or elements), and opens every Docs page with each "Show code" expanded, failing docs code that is not the ABMEX CodeBlock (Storybook's highlighter outside a story), a block whose rendered text differs from its source text (a stylesheet collapsed its whitespace) or unformatted docs JSX; negative fixtures: an unformatted snippet story and the `Checks/Collapsed code block` and `Checks/Storybook highlighter` Docs pages; since 2026-12-10), `pnpm test:stories` (`@storybook/addon-vitest` 11.0.3: every story of `apps/storybook` renders in headless Chromium with its play function, `apps/storybook/vitest.config.ts`; also the Storybook MCP server's `test-run` tool; since 2026-12-10, 601 stories passing), `pnpm test:browser` (Playwright: tab focus and timing; Tailwind `dark:` and `light:` variants across nested scopes, restored; Sidebar collapse, keyboard order and resizing, persisted state and chevron morph), and the Swift theme tests.

### The ratchet baseline on 2026-12-06

| Rule | Violations counted | Where |
|---|---|---|
| `rank-directory` | 11 files | everything under `packages/ui/src/primitives/` |
| `base-prefix-export` | 3 | `BaseLayoutContainer` and its types |
| `raw-colour-literal` | 10 | `ColorSystem.tsx` (8), `ThemeEditorPanel.tsx`, `themePalette.ts` |
| `text-below-11px` | 12 | theme editor (8), `ColorSystem` (2), `Tabs`, `Switcher` |
| `heroui-import` | 21 | 21 component files in `packages/ui/src`; see [`docs/decisions/base-library.md`](../decisions/base-library.md) |
| `consumer-name` | 25 | `provider.tsx` (17), the root barrel (3), and mentions in four component files |

Run `node scripts/check-governance.mjs --list` for the current list. A fix lowers a count; the same pull request runs `--update` so the baseline never allows more than what exists. The baseline is never edited to admit a new violation.

## Checks from the organising principles

The owner's four organising principles of 2026-09-20 (knowledge base note `document/design-system-maturation-organizing-principles`) each need a check. One exists; three are planned.

| Principle | Check | State |
|---|---|---|
| P1. One repository, one package per concern; evolve, never restart | Fail if `packages/` gains a directory other than `themes`, `ui`, `ai`, or if two packages export the same name | planned |
| P2. The base library is decided once, in writing | [`docs/decisions/base-library.md`](../decisions/base-library.md) exists; `heroui-import` ratchet | exists |
| P3. The component set is the gate; report n of N | A `COMPONENTS.md` manifest listing every component the system intends to ship, each marked shipped or not; a script prints "n of N" and fails if an exported component is missing from the manifest | planned |
| P4. Boring token categories first | `node scripts/token-census.mjs` prints, per token category, how many tokens exist and how many reach the Tailwind theme file, and lists categories at zero. Reports only | exists |

[TOKENS.md](TOKENS.md) is subordinate to P3: token work that no listed component needs waits.

## Rules with no check yet

Listed in the order they should gain one. "Ratchet" means the check starts by counting existing violations, as above.

| Priority | Rule | Source | Planned check | Notes |
|---|---|---|---|---|
| 1 | Spec checks cover shipped components, not only the prototype | CF-01, 02, 05, 15, 25, 27 | Parameterise the existing check files over every component that has a manifest; ratchet on "components without a manifest" | The largest gap: 24 of 32 spec features have no check file, and the 8 that do test one unshipped component. |
| 2 | Automated accessibility scan in every story or fixture, styled and unstyled; keyboard tests | CF-16 | axe in vitest over fixtures; keyboard test per pattern | Met for `@abmex/ui-v2` since 2026-12-08 (`contract/stories.test.tsx`: axe over every story, styled and unstyled; keyboard tests per component). Not met for `@abmex/ui`. |
| 3 | Composition graph has no cycles; package edges point `ai` to `ui` to `themes`; only `ui` imports the engine | CF-03 | dependency-cruiser rules | One module-level back edge exists today between `primitives/foundation` and `components/layout`. |
| 4 | Tokens only: no size, shadow, duration or z-index literals; no palette utilities; no arbitrary values | CF-10 | Token lint (decision D6), started in warning mode | The ratchet covers colour literals and small text only. |
| 5 | Parts by dot notation; no flat part exports | CF-05 | Extend `cf05-exports` to shipped entries; ratchet | Only `Tabs` complies today. |
| 6 | No persistence, network or document writes in `ui` | principle 7 | Lint for `localStorage`, `fetch`, `document.documentElement` in `packages/ui/src`; ratchet | Known sites: prompt history hook, theme transition slider. |
| 7 | Test and story floor per component | CF-18 | Meta-check: every manifest has tests and stories covering its options | Since 2026-12-07 every component and public hook exported by `@abmex/ui` has a story file (`packages/ui/src/**/*.stories.tsx`, served by `apps/storybook`) with a default story, controls and its main variants and states. Since 2026-12-21 a missing story fails `pnpm test` in all three packages. The story-per-option floor is still neither checked nor met. The Storybook accessibility panel (`@storybook/addon-a11y`) runs on every story by hand only; it is not a gate. `@storybook/addon-vitest` runs every story by hand (`pnpm test:stories`, since 2026-12-10); it is not in `pnpm check`. |
| 8 | Theme axes do not write each other's properties; theme CSS is prefixed and inside a cascade layer; switching does not re-render | CF-31, TOKENS section 4 | Selector lint plus a render-count probe | |
| 9 | Logical properties only | CF-30 | Stylelint logical-properties rule; exemptions counted | |
| 10 | State vocabulary; styling surface; variants only at the root | CF-07, 08, 09 | Type-level lint on prop names; attribute-name lint | CF-07 wording depends on decision D1. |
| 11 | Controlled state with details; declared state machine; event order | CF-13, 24, 28 | Shared model-based harness | Spec layer 3. |
| 12 | Lifecycle status changes only through the transition script; nothing removed without deprecation | CF-17 | Transition script plus export-diff lint against the last release | |
| 13 | Docs generated from manifests do not drift | CF-19 | Drift check | Known drift today: tabs README, DESIGN.md versus token sizes. |
| 14 | Placement between `ui` and `ai` | CF-20 | Versioned lexicon grep over exported names | Needs `@abmex/ai` (decision D2). |
| 15 | Per-component bundle budget | CF-32 | size-limit | |
| 16 | Any file claiming DTCG validates as DTCG 2025.10 | TOKENS section 5 | JSON-schema validation in `generate-platforms.mjs` | |
| 17 | Consumers: no vendored copies, version within the bound, tokens only | GOVERNANCE, consumer rules | A small check script run in each consumer's CI | Runs outside this repository. |

Rules that cannot be mechanised (naming quality, "one of each", whether a proposal searched properly) are enforced by the pull-request checklist in the styleguide and by review.

## How a new gate is introduced

1. Write the check so that it reports violations with file and count.
2. If existing code violates it, add the rule to the ratchet (or give the check its own baseline) so CI is green on day one and red on any increase.
3. Add the row to "Gates that run" and remove it from the table above, in the same pull request.
4. When the count reaches zero, delete the baseline entry; the rule is now absolute.

A gate is never removed or weakened as a side effect. Removing one is a class 3 change with its own line in the changelog. The three gates restored here were lost when a merge took an older `package.json`, and nothing noticed. Until a check guards the script list itself, a pull request that edits `package.json` scripts or a workflow file says so in its description, and the reviewer compares the gate list against this register.

## Agents

Most changes are made by coding agents, so the rules have to be where agents read them and failures have to explain themselves.

- `CLAUDE.md` points to this folder; an agent reads `STYLEGUIDE.md` before touching a component.
- Every check prints the rule, the file, and what to do, not only a failure.
- Each component's doc ends with instructions for agents (spec section 0.5).
- Review-bot findings are checked against these rules before being applied.

## Sources for tool choices, checked 2026-12-03

- [`evilmartians/design-lint`](https://github.com/evilmartians/design-lint): Tailwind v4 token rules for Oxlint and ESLint; repository confirmed on GitHub, created 2026-09-16.
- [`eslint-plugin-tailwind-design-tokens`](https://github.com/KMavr/eslint-plugin-tailwind-design-tokens) and [`zudo-design-token-lint`](https://github.com/Takazudo/zudo-design-token-lint): alternatives; the second also covers spacing.
- [`@shadcn/lint` write-up](https://www.stork.ai/blog/the-ai-guardrail-for-tailwind-css): reported by a secondary source only; not verified against the package.
- [Biome token lint plugin](https://www.benedikt-sperl.de/blog/enforcing-design-tokens-with-biome-lint-plugin) and [colour-token guardrails with a theme reset](https://www.raymonda.xyz/blog/design-system-guardrails-color-tokens): approaches.
- Governance practice (change tiers, deprecation windows, status labels): [DesignOps governance](https://www.designsystems.one/designops/governance), [Pegasus](https://www.pegasusdesignsystem.com/blog/design-system-governance), [adoption foundations](https://sujeet.pro/articles/design-system-adoption-foundations). These are practitioner write-ups, not primary documentation of the systems they cite.
