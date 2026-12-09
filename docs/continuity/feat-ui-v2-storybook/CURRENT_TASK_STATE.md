# Current task state — feat/ui-v2-storybook

Updated: 2026-12-08 (largo; lead Claude Fable 5.2; implementation agent Claude Opus 5.5 "contract-v1")

## Resume here

- **Base Component Contract 1.0 approved** by the owner 2026-12-08 with rulings OD-1 to OD-7 (`docs/decisions/base-component-contract-1.0.md`, section 16). Lead calls since: part naming rule (RAC slot name when RAC routes the part through a slot, else the component's name) and element-less RAC triggers re-exported unchanged; both recorded in contract section 5 / CCC-6.
- **Phase D in progress** in `packages/ui-v2` (`@abmex/ui-v2` 0.15.0, RAC 1.23.0 exact). 85 component folders plus experimental/Toast; every RAC 1.23.0 export has a counterpart (Toast alpha, only at @abmex/ui-v2/experimental/Toast, tracking UNSTABLE_ upstream); story checks (axe both modes, SSR = hydrated, story index) in pnpm check; CodeBlock, MarkdownRenderer, ColorSystem, ThemeEditor done behind own subpaths (13da312); PR #34 description rewritten. Commits, oldest first: d212c5e, 3145789, 156c213, fe7396b, 94f557e, 61e3d31, 724f4a3, 59a4d11, 8d1d20c, 27ca107, e3f4002, f2ba83e, 1caa3d7, 43f2d4f, cc8b3ee, a6cd7aa, ec6ed5a (contract docs: b25e5de, 4edaf69, 058ab69).
- **Lead orders (2026-12-08), in this sequence:** (4) close gaps: LoadMoreItem parts (ListBox, GridList, Menu, Table, Tree), CalendarMonthPicker/YearPicker parts, bottom Sheet full width, axe scan over every ui-v2 story in both modes (CF-16), server-render-equals-hydrated per component (CF-25), story-index count check, all wired into `pnpm check`; (3) Toast as ABMEX Toast (stable names, later ruled: lifecycle alpha, exported only under /experimental, lifecycle.note records UNSTABLE_; RAC id exceptions accepted (SPEC CF-25); palette engine stays at ThemeEditor (D3)); (1) CodeBlock, MarkdownRenderer (react-syntax-highlighter 16.1.1, react-markdown 10.1.0, remark-gfm 4.0.1), ThemeEditor, ColorSystem (culori 4.0.2, react-colorful 5.7.0), each heavy dependency behind its own subpath; PR description records that the owner's placement ruling covers this class 2 addition; (2) note in the contract that v1 ButtonGroup/SegmentedControl map to ToggleButtonGroup/Toolbar.
- Report to the lead every four components.

## Pending owner questions (may change the foundation later; keep that code isolated in `src/contract/contract.tsx`)

1. Defaults: per-component contexts (as S2 does) vs the one `ComponentDefaultsProvider`.
2. `abmex-*` classes: identity-only hooks (current) vs carrying the look through a shipped stylesheet (HeroUI v3 model).
3. Styling surface: RAC `className`/`style`/`render` pass-through (current) vs a restricted styles API.

## Running / environment

- Storybook dev server on largo :43188 serves this worktree (`/Volumes/FLOUNDER/dev/abmex-ui-v2`); the owner watches it. Not started by the implementation agent; do not stop it.
- Browser checks so far: headless isolated Chrome profile (chrome-devtools-isolated), not the owner's Chrome.
- adagio sshd was unreachable earlier on 2026-12-08; container deploys wait for it.
