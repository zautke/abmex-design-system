# Plans — feat/ui-v2-storybook

Source of truth: `docs/superpowers/specs/2026-12-08-ui-v2-and-storybook-design.md` and `docs/decisions/base-component-contract-1.0.md`. This file tracks status only.

| Phase | What | Status |
|---|---|---|
| C | Contract 1.0 + CCC refinement on RAC; foundation in `packages/ui-v2/src/contract/` | **done**, approved 2026-12-08 (OD-1..7) |
| D | One `ui-v2` component per RAC component, then generic non-RAC ones | **in progress**: every RAC 1.23.0 export has a counterpart (Toast alpha at @abmex/ui-v2/experimental/Toast); generic dependency-free set done; gaps closed; dependency components done (CodeBlock, MarkdownRenderer, ColorSystem, ThemeEditor); next: lead-ruled decisions applied; open: three foundation questions, release-protocol live run |
| A | Storybook docgen controls everywhere, three ABMEX groups, `ui-v2` publish wiring | pending (ui-v2 stories already under ABMEX/UI-v2) |
| B | rem everywhere (themes tokens, v1 px, kit px at build) | pending |
| E | `ai` composed components on `ui-v2` | after PR #8 merges |

## Phase D order (lead, 2026-12-08)

1. Gaps: LoadMoreItem parts; Calendar Month/Year pickers; Sheet full width; axe scan per story in both modes; SSR = hydrated per component; story-index count check; all in `pnpm check`.
2. Toast (stable ABMEX names; lifecycle alpha, exported only under /experimental).
3. CodeBlock, MarkdownRenderer, ThemeEditor, ColorSystem with v1's exact dependency versions, each behind its own subpath.
4. Contract note: v1 ButtonGroup/SegmentedControl map to ToggleButtonGroup/Toolbar (principle 6).

Release slicing unchanged: phase merges are MINOR releases with CHANGELOG and the four release records.
