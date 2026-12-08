# Plans — feat/ui-v2-storybook

Source of truth: `docs/superpowers/specs/2026-12-08-ui-v2-and-storybook-design.md`. This file tracks status only.

## Goal

Build the system's final package shape without breaking consumers:
- `@abmex/ui-v2` (new): one ABMEX component per RAC component plus the generic components (by placement rule), on Base Component Contract 1.0. Published in lockstep with `ui`/`themes`.
- `@abmex/ai` (from PR #8, persistence today): AI-specific composed components rebuilt from `ui-v2` parts.
- `@abmex/ui` v1 frozen until cutover; cutover renames `ui-v2` → `ui` (the one breaking release, owner's word only).
- Storybook: groups React Aria; ABMEX/Tokens, ABMEX/Theme, ABMEX/UI (v1), ABMEX/UI-v2, ABMEX/AI. Controls on every story (react-docgen-typescript). Everything sized in rem.

## Phases and order

| Phase | What | Status |
|---|---|---|
| C | CCC model + Base Component Contract 1.0 layered on RAC; foundation code in `packages/ui-v2/src/contract/`; Disclosure prototype on it; owner approves the text | **next** |
| D | Base `ui-v2` components rewritten to conform (first 14: Button, TextField, TextArea, Tabs, Menu, Select, Dialog, Popover, Tooltip, ListBox, GridList, Switch, Checkbox, Disclosure; then the rest of the 52 kit components; then generic non-RAC pieces) | pending (after C approval) |
| A | Storybook: docgen controls everywhere, the three ABMEX groups, `ui-v2` published-package wiring (publish.yml, tag script) | alongside C/D |
| B | rem everywhere: `@abmex/themes` lengths to rem (same values at 16px root), v1's 11 arbitrary `[Npx]`, vendored kit px rewritten at build by the existing Vite kit transform | alongside |
| E | `ai` composed components on `ui-v2` | after PR #8 merges |

Release slicing: one PR per phase (A, B, C); D in batches of ~8; E by family. Each merge = MINOR release + four release records.

## Non-goals

Cutover release; fluid `clamp()` sizing (ruled for later, recorded in kb); any change to `@abmex/ui` v1 beyond shared-token rem; kb Styleguide / KbNote / kb proxy (dropped by owner 2026-12-08).
