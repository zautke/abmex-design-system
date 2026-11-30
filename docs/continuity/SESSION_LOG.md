# Session log

## 2026-10-26 — release-protocol correction

User corrected release branches to exactly THREE numbers: merge to development bumps MINOR; promotion to main bumps MAJOR. Audit corroborated the canonical KB's existing2026-10-16 external-format exemption; global memory retained obsolete unconditional four-number rules and project memory omitted exceptions. Primary missed the addendum and falsely blocked integration; blocker withdrawn. Added identical prominent NON-NEGOTIABLE table to project CLAUDE.md (original/worktree), global SSoT AGENTS.md and current KB protocol. Replaced old global bump paragraph, archived superseded KB body, corrected active continuity and notified CEV coordination. No separate release metadata workaround needed. This is a documentation correction, not a package publish.

## 2026-10-26 — final candidate and cross-team checkpoint

Luna/high implementation, independent code review, distribution and learning contexts used; no Sol escalation. Final198/198tests, declaration check, artifact3/3, normal prepack/pack and176-package fresh consumer passed. Real-user Chrome exercised two compositions, merged disabled state, both modes, navigation, Enter/Space and reset; console warnings/errors empty; tab/server closed. Learning used two fresh reviewers and bounded control/replay/holdout; one callback-ownership acceptance clause trialed as0.2.1, no method edits. Detailed evidence/learning under docs/superpowers/plans and KB003 run/learning notes. Full transcription coverage remains limited to labeled summaries and session artifacts.

Read latest CEV board including report and baseline PR#3 decision; posted XT-MSG-005/009, PRIMARY-MSG-008 and action/hub updates, readback verified. No CEV code edits or merges by primary. Restored missing extraction/learn symlink aliases without copied source. Package-version mapping remains user decision; no primary commit/publish.

## 2026-10-26 — six-primitives and CEV planning handoff

- Updated continuity from the local evidence checkpoint and canonical KB run/board. Latest observed suite result: `pnpm test` passed 192 tests in 22 files; no independent acceptance inferred.
- Outstanding 003 gates: current contract review and disabled callback/type alignment; latest packed-consumer and browser checks; descriptor/schema reconciliation; frozen evidence packet and mandatory learn cycle. Prior browser run used built workspace exports, not a fresh packed install; email identity was not independently confirmed.
- PRIMARY-MSG-006/CEV-002 authorizes theme planning only. Plan submitted, learning reviews complete, dispositions proposed; primary/user deliberation and explicit implementation assignment remain pending.
- Current theme direction proposed by CEV: `cev` as second family next to Phosphor; app-local MUI/chat adapters. Working interpretation is Merlyn and CEV families each in light/dark, pending confirmation. No proposal is adopted here. G1–G8 remain unanswered on the board.
- Recorded unresolved release/version and skill distribution questions. Verified skill source moved to `~/.agents/settings/global/claude-profiles/fe/skills/`; do not recreate previous aliases or copies.

## 2026-10-22

- publish 0.7.0-next.8 failure https://github.com/zautke/abmex-design-system/actions/runs/39681613398 — registry ok (ui+themes@0.7.0-next.8 present, `next` dist-tag at 0.7.0-next.8, SLSA v1 provenance present); run conclusion is `failure` and its logs were not retrievable (403), so a failing step after publish is unverified.

## 2026-10-21 — donor extraction and base contract

- Captured user-approved Maximum Flexibility Axiom, replaceable defaults, token authority, additive-only extensions, named public parts, independent instances, persistence capabilities, and two-composition verification.
- Created `projects/design-system/donor-component-extraction-parent` and child `base-component-contract` in the singular kb.
- Added [BASE_COMPONENT_CONTRACT.md](BASE_COMPONENT_CONTRACT.md) with a provisional React/TypeScript proto-component code block. No production component changes.
- User requested comparison with MUI and other popular systems; research and final interface decisions remain open.
- Follow-up: official docs, Context7, and GitHub research recorded in contract revision 0.2. Final interface decisions remain open. Prototype strict TypeScript check passed with zero diagnostics; no runtime test claimed.
- Prior migration test results below are historical, not rerun. Current browser work must respect the no-Playwright instruction.

## 2026-10-07

- Added scoped transition CSS so theme transitions apply to any controller target, not only `html`.
- Added DTCG-shaped motion source and generated CSS/TypeScript/Swift platform artifacts.
- Added SwiftUI package foundation and native component matrix.
- Themes build passed with 200 contrast pairs and zero failures. Full `pnpm check` was still running when this entry was written.
- Preparing commit, push, pull request, and transfer to `/Volumes/MACDEV/abmex-ai`.
- Committed as `fcb4510`, pushed source remote, opened source PR #1.
- Created private `zautke/abmex-ai`, transferred `main` and `feat/abmex-ai-foundation`, opened transfer PR #1.

## 2026-10-07 — npm OIDC publish workflow

- Ported `publish-to-npm` from `zautke/design-system` into `.github/workflows/publish.yml` (no npm workflow exists in `../blogg`), plus `scripts/create-tags-and-releases.mjs`.
- Run 37655997174 failed on `ERR_PNPM_IGNORED_BUILDS` (esbuild); fixed with `allowBuilds`. Run 37656509966 passed install/check and failed at publish: OIDC token exchange 404 because neither package exists on npm or has a trusted publisher.
- Added `repository` metadata (npm requires `repository.url` to match the publishing repo).
- Release events SSoT: kb `ABMEX Release Ledger (append-only)`; procedure: kb `Runbook — bootstrap and operate npm OIDC trusted publishing (pnpm workspace)`.
