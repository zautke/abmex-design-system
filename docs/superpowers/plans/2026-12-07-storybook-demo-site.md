# Storybook demo site: React Aria group + ABMEX group

Implementation agent: Claude Opus. Onboard first: `docs/governance/ONBOARDING.md`.

## Context

The system has no Storybook. `ENFORCEMENT.md` row 7 says "No stories exist yet", the only live surface is the one-page Vite exercise in `packages/ui/demo`, and `INTAKE.md` rows 13 and 16 already call for a Storybook with an accessibility addon and a theme workbench. React Aria Components is the ruled base library (`docs/decisions/base-library.md`), so the owner wants one site that shows the complete base library next to the system built on it, under the system's own tokens and modes.

Outcome: a Storybook 11 site with two top-level sidebar groups, runnable locally, buildable to static files, and served on the LAN from adagio.

Owner answers (2026-12-07):

1. React Aria group comes from Adobe's official starter kits, skinned with ABMEX tokens.
2. Hosting: local dev server, static build, and a container on adagio.
3. ABMEX depth: every export on `development` gets a story file with a default story, controls, and its main variants and states. The full story-per-option floor (CF-18) stays with each component's contract work.

## Facts checked 2026-12-07

| Fact | Value | Source |
|---|---|---|
| Storybook | 11.0.3; `@storybook/react-vite` peers `vite ^6.3 \|\| ^7 \|\| ^8`, React 18/19, TypeScript ^5.9 | `npm view` |
| Repo toolchain | Vite 7.3.3, React 19.2.6, TypeScript 5.9.3, Vitest 4.1.6, pnpm 11.1.3 | root `package.json` |
| Storybook 11 changes | CSF 4 factories (`definePreview` → `preview.meta` → `meta.story`); sidebar order is `storySorts` in `main.ts` (preview `storySort` is ignored); `@storybook/test-runner` removed in favour of `@storybook/addon-vitest`; CSF 3 still loads | Context7 `/storybookjs/storybook` v11.0.2 docs, migration guide |
| React Aria Components | 1.23.0 on npm; the repo resolves 1.21.1 only transitively through HeroUI 3.2.2 | `npm view`, `pnpm-lock.yaml` |
| Starter kits | Three ZIPs on https://react-aria.adobe.com/getting-started: Vanilla CSS, Tailwind CSS, Vanilla CSS (Hooks). Each holds every component with stories | Context7 `/websites/react-aria_adobe` |
| Mode and family | `data-mode="dark\|light"` selects the mode; `data-theme` selects the family (Phosphor when absent, `cev`) | `TOKENS.md` section on selection, `phosphor.tokens.css` |
| Disk | FLOUNDER 30 GiB free | `df` |

Not verified: the exact Storybook version and CSF version inside Adobe's ZIPs, and their licence file. Read both after download, before vendoring.

## Approaches considered

- **Chosen: one private workspace app, colocated ABMEX stories, vendored Adobe kits.** `apps/storybook` owns all Storybook dependencies and the React Aria group; ABMEX stories sit beside their components as the styleguide requires. Nothing is added to the published packages.
- Storybook inside `packages/ui`: fewer folders, but puts about ten dev dependencies and the vendored kits into a published package's tree and widens the governance ratchet's scan. Rejected.
- Two Storybooks joined by composition: keeps Adobe's kit untouched, but needs two servers and two containers and does not share the mode toolbar. Rejected.

## Design

### Layout

```
apps/storybook/
  package.json          private, name @abmex/storybook, no version bump rules
  .env                  ABMEX_STORYBOOK_HOST=0.0.0.0, ABMEX_STORYBOOK_PORT, ABMEX_STORYBOOK_URL
  .storybook/main.ts    defineMain: stories globs, addons, storySorts, viteFinal
  .storybook/preview.tsx  definePreview: styles, mode + family toolbar, a11y
  src/abmex-skin.css    Adobe kit variables mapped to ABMEX role tokens
  src/tokens/*.stories.tsx   token pages
  src/react-aria/components/  vendored Vanilla CSS kit (stories + CSS)
  src/react-aria/hooks/       vendored Vanilla CSS (Hooks) kit
  Dockerfile, compose.yaml    adagio container
packages/ui/src/**/<Name>.stories.tsx   ABMEX component and hook stories
```

`pnpm-workspace.yaml` gains `apps/*`.

### Sidebar

`storySorts` in `main.ts`:

```
React Aria
  Components   (every component in the kit)
  Hooks        (every hook example in the hooks kit)
ABMEX
  Tokens       Color, Typography, Motion, Scale, Stacking, Opacity
  Theme        Modes, Families, Theme controller, Theme editor
  Components   one entry per exported component
  Hooks        one entry per exported hook
```

Story titles carry the group prefix (`ABMEX/Components/Tabs`). The vendored kit's titles are rewritten to `React Aria/Components/<Name>` and `React Aria/Hooks/<Name>`; that title line is the only edit made to vendored story files.

### Theme switching

One global decorator in `preview.tsx`, used by both groups:

- `@storybook/addon-themes` `withThemeByDataAttribute` with `attributeName: 'data-mode'`, themes `dark` and `light`, default `dark`.
- A second toolbar global `family` (`phosphor`, `cev`) whose decorator sets or removes `data-theme` on the story root.
- Imports `@abmex/themes` token, font and motion CSS and the `@abmex/ui` stylesheet once.

`src/abmex-skin.css` redefines the colour, radius, font and focus-ring custom properties that Adobe's kit CSS reads, pointing each at an ABMEX role token. No raw colour values in that file. The kit's own `prefers-color-scheme` blocks are overridden so `data-mode` alone decides.

### ABMEX group content

- **Tokens.** Stories, not MDX doc blocks, so the mode toolbar re-colours them live. One small `TokenTable` component in `apps/storybook/src/tokens/` reads the built token data and renders name, `var(--token)` swatch or specimen, and computed value. Data sources, never hand-copied lists: `@abmex/themes/phosphor/tokens.json`, `packages/themes/src/motion.tokens.json`, `packages/themes/src/scale.tokens.json`, and `motionTokens` from `@abmex/themes/motion`. Motion page plays each named animation and duration; it honours reduced motion.
- **Theme.** Modes side by side (two nested `data-mode` scopes), both families, `createThemeController` from `@abmex/themes` driving `ThemeToggle` and `ThemeTransitionSlider`, and `ThemeEditorPanel` with `ColorSystem`.
- **Components.** One `<Name>.stories.tsx` beside each component exported from `packages/ui/src/index.ts` (families chat, composer, status, conversations, settings, theme, tabs, button-group, theme-toggle, layout; `Text`, `Icon`, `Button`, `IconButton`, `BaseLayoutContainer`, `StatusDot`, `CopyButton`, `ErrorBoundary`). CSF 4. Default story with controls, then main variants and states. Fixture data is local to the story file and names no consumer (principle 7). Seed arguments from existing tests in `tests/components/` and from `specification/prototype/Disclosure/Disclosure.fixtures.tsx` where they exist. Merlyn's 59 previews (INTAKE row 16) are evidence for realistic props only; none are copied.
- **Hooks.** One story per public hook: the six in `packages/ui/src/hooks/` and `useButtonBehavior`. Each renders a minimal harness that shows the hook's returned state changing.

### Accessibility

`@storybook/addon-a11y` is on for every story, so the axe panel is visible in both groups. Turning that scan into a gate (CF-16, `addon-vitest`) is a separate change to `ENFORCEMENT.md` and is not part of this plan.

## Steps

1. **Onboard.** `TERMS.md`, last five blackboard entries, append the onboarding line. Class of change: class 1 (additive: new stories and tooling). Four intake agents are live in sibling worktrees; touch none of their branches.
2. **Worktree.** `git worktree add /Volumes/FLOUNDER/dev/abmex-storybook -b feat/storybook development`; draft pull request into `development`; push every commit.
3. **Scaffold `apps/storybook`.** Write the files by hand; do not run `storybook init` (it rewrites root config). Dev dependencies, exact versions: `storybook`, `@storybook/react-vite`, `@storybook/addon-docs`, `@storybook/addon-themes`, `@storybook/addon-a11y` at 11.0.3, `react-aria-components` 1.23.0 plus whatever the kits import, `@tailwindcss/vite` 4.3.0, workspace `@abmex/ui` and `@abmex/themes`. `main.ts` reads host and port from `.env` and throws when either is unset, the same pattern as `packages/ui/demo/vite.config.ts`. Root scripts `storybook` and `build-storybook` delegate with `pnpm --filter @abmex/storybook`.
4. **Ports.** Dev `ABMEX_STORYBOOK_PORT=43188`, adagio container `ABMEX_STORYBOOK_PUBLISH_PORT=43189`. Before committing, confirm both are free: `lsof -i :43188` on largo, `docker --context adagio-ssh ps --format '{{.Ports}}'` for adagio.
5. **Vendor the kits.** Download the Vanilla CSS and Vanilla CSS (Hooks) ZIPs into fresh empty folders in the scratchpad, read the licence and `package.json`, then copy only `src` stories, components and CSS into `apps/storybook/src/react-aria/`. Keep Adobe's licence file and add a `PROVENANCE.md` naming the URL, date and kit version. Leave their stories in the CSF version they ship in.
6. **Skin.** Write `abmex-skin.css`; check every vendored component in both modes.
7. **Tokens and Theme stories.**
8. **ABMEX component and hook stories**, family by family, committing each family.
9. **Keep stories out of the published package.** Exclude `**/*.stories.tsx` from the `packages/ui` library build, declaration output and `tsc` include if they are picked up; `tests/package-css.test.mjs` and `pnpm test:types` must still pass with an unchanged `dist` file list.
10. **adagio container.** `pnpm build-storybook` on largo, then a one-stage image (`nginx:alpine` plus `COPY storybook-static`), built and started with `docker --context adagio-ssh compose up -d --build`. Publish `0.0.0.0:${ABMEX_STORYBOOK_PUBLISH_PORT}:80`, `restart: unless-stopped`, no bind mounts. `ABMEX_STORYBOOK_URL=http://adagio.local:43189` in `.env`.
11. **Documents made true.** `ENFORCEMENT.md` row 7 (stories now exist; the meta-check still does not), `INTAKE.md` rows 13 and 16, `README.md` run instructions, `packages/ui/CHANGELOG.md`. The pull request description states that root `package.json` scripts and `pnpm-workspace.yaml` changed and that no gate was dropped.
12. **Release.** After review bots have posted and been answered: merge to `development`, bump both packages 0.14.0 to 0.15.0 in lockstep, write all four release record surfaces, append the closing blackboard line.

## Risks

- **Two React Aria copies.** The Storybook app uses 1.23.0 while HeroUI resolves 1.21.1. The groups do not share a tree, so this should be inert; if a context or portal clash appears, align with a workspace `pnpm.overrides` entry and record it in the pull request.
- **Ratchet.** Stories under `packages/ui/src` are scanned by `scripts/check-governance.mjs`. Fix any hit in the story; never edit `scripts/governance-baseline.json` to admit one.
- **Tailwind in Storybook.** ABMEX components need the compiled stylesheet. First choice is the `@tailwindcss/vite` plugin in `viteFinal` with `packages/ui/src/styles/tailwind.css`; if HeroUI's styles do not resolve that way, import the built `@abmex/ui/styles.css` and make `storybook` depend on `pnpm build`.
- **Known red test.** `tests/browser/tabs.test.mjs` already fails on `development` (blackboard 2026-12-06) and is outside `pnpm check`. Not caused by this work.

## Verification

1. `pnpm check` passes in the worktree before every commit; quote its tail in the pull request.
2. `pnpm storybook` serves on `0.0.0.0:43188`; `pnpm build-storybook` exits 0 with no warnings about missing stories.
3. Count check, reported as numbers: stories under `React Aria/Components` equals the component count in the kit; `ABMEX/Components` has an entry for every component exported from `packages/ui/src/index.ts`; `ABMEX/Hooks` has seven.
4. Live, in the owner's Chrome profile, by clicks and keys only, screenshot before and after each action: open `http://adagio.local:43189`; expand both groups; open one story from each of the eight leaf sections; toggle mode dark to light and family Phosphor to CEV on a React Aria story and on an ABMEX story and see both re-colour; open the Accessibility panel; change one control. Console shows no new errors.
5. `docker --context adagio-ssh ps` shows the container healthy and bound on `0.0.0.0:43189`.
6. Run recorded in the project's knowledge base run ledger. Close every tab and stop the dev server afterwards; the adagio container stays up and is named in the closing blackboard line.
