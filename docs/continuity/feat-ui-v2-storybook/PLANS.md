# Plans — feat/ui-v2-storybook

Source of truth: `docs/superpowers/specs/2026-12-08-ui-v2-and-storybook-design.md` (approved with changes) and `docs/decisions/base-component-contract-1.0.md` (approved 2026-12-08, OD-1..7). Status only here.

## Goal

Final package shape without breaking consumers: `@abmex/ui-v2` (RAC-wrapped primitives + generic components, contract 1.0), `@abmex/ai` (persistence + AI-domain composed components built from ui-v2), `@abmex/ui` v1 frozen until cutover (rename ui-v2 → ui on the owner's word). Storybook groups: React Aria; ABMEX/Tokens, Theme, UI (v1), UI-v2, AI. Controls and a real code snippet on every story; everything in rem (fluid clamp later).

## Phases

| Phase | What | Status |
|---|---|---|
| A | Docgen controls everywhere, ABMEX groups | done: 0.17.0 (PR #35) + PR #34 |
| B | rem everywhere | done: 0.17.0 (PR #35) |
| C | CCC + Base Component Contract 1.0 on RAC | done, approved (PR #34) |
| D | ui-v2 components | done: every RAC 1.23.0 export + generic + dependency components (PR #34) |
| E | AI-domain components rebuilt in `@abmex/ai` on ui-v2 | **next**; `@abmex/ai` now on development (0.18.0) |
| — | Storybook: code panel, MCP, ABMEX/AI v1 group | done (PR #34) |
| — | Cutover | owner's word only |

## Non-goals

Fluid clamp (later); kb Styleguide/KbNote/kb proxy (dropped by owner 2026-12-08); any v1 source change except shared-token rem.
