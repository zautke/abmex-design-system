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

## 2026-10-09 — PR reviews, 0.7.0-next.5

- Codex P1 on PR #4 valid (themes left at next.4); bumped to lockstep (`e55a47a`), merged `6ddad7c`; run 37976835873 published both packages via OIDC with provenance; tags + releases created.
- Merlyn PR #32 retargeted to `development`; `c97dbf8` pins both next.5 from the registry (committed lockfile had resolved next.4 while package.json pinned next.5). Verified in a clean worktree: frozen install, typecheck, build:chrome, components 198/198. Not merged.

## 2026-10-10 — SSoT component spec: research → feature list → layer 1

- Plan approved (plan mode) after reframing: research round, zero-to-finalized common feature list with glm-5.3 + kimi-k3 peers, `specification/` with ONE prototype grown feature-by-feature.
- User decisions: `@abmex/ui` + `@abmex/ai` real packages; debug surfaces genericised → ui; `ai` keeps drop-in plumbing behind seams and MUST compose ui.
- Phase 0: kb hub, research index, 3 append-only ledgers, feature list.
- Phase 1: 11 web queries, 7 Context7 queries, 8 leader source files via `gh api`; HeroUI Button/Disclosure source + CSS captured. Raw + analyses verbatim in kb (7 notes). Peer MCP wrappers failed on long prompts; delivered via direct streaming curl.
- Phase 2: 23 rows → R1 (0 rejects, 6 amendments) → 9 new rows → R2 (0 rejects, 7 amendments) → user: all 32 `final`; prototype Disclosure.
- Phase 3: branch `spec/ccc-foundation`; `specification/{SPEC.md,features.json,README.md}`, `prototype/Disclosure` on HeroUI engine, checks CF-01/02/04/05/27/32 + completeness gate; `@heroui/react`+`@heroui/styles` 3.2.2 added to root devDeps; `spec:check` script + vitest include. Layer 1 commit `4138946`: 7 files / 23 tests green, full suite 28 / 198 green. Not pushed.
- kb `database is locked` from ~22:00Z; pending entries staged in `~/.claude/deferred-kb-sync/`.

## 2026-10-12

- PR #6 merged to `main` (`4ad2569`): `publish.yml` gains final `always()` step `Notify publish webhook` (POST status/version/dist-tag/published/sha/run_url to secret `PUBLISH_WEBHOOK_URL`, optional bearer `PUBLISH_WEBHOOK_TOKEN`, routine `/fire` body shape). Consumer modes documented in repo `CLAUDE.md` (local: `gh run watch --exit-status` + registry retry; cloud: routine API trigger, prompt `docs/routines/post-publish.md`).
- Lockstep bump 0.7.0-next.6 published by run 38294594198 (success). Webhook delivered once to the webhook.site catcher currently in `PUBLISH_WEBHOOK_URL`; swap to the routine `/fire` URL + token once created on claude.ai/code/routines (CLI cannot mint tokens). Claude Code routine GitHub triggers support only PR and Release events, not `workflow_run`, hence the outgoing step.

## 2026-12-20

- publish 0.0.19 success https://github.com/zautke/abmex-design-system/actions/runs/50593976458 — registry ok (ui+themes 0.0.19, latest=0.0.19, provenance slsa v1)
- publish 0.0.20 (tag `@abmex/ui@0.0.20+322`; npm strips build metadata, registry version is `0.0.20`) success https://github.com/zautke/abmex-design-system/actions/runs/50594629993 — registry ok (ui+themes 0.0.20, `latest`=0.0.20, provenance slsa.dev/provenance/v1)

## 2026-12-21

- publish 0.0.25+423 success https://github.com/zautke/abmex-design-system/actions/runs/50794662483 — registry ok (`@abmex/ui@0.0.25` published 11:58:39Z, `@abmex/themes@0.0.25` published 12:00:29Z; provenance slsa.dev/provenance/v1 ok). An earlier themes E404 was a premature one-shot check, not a publish failure. Note: version carries `+423` build metadata on a trunk release (npm strips it).
- publish 0.0.26 (tag `@abmex/ui@0.0.26+427`, npm normalizes build metadata away) success https://github.com/zautke/abmex-design-system/actions/runs/50800158154 — registry ok (ui+themes 0.0.26, `latest`=0.0.26, provenance slsa v1)
- publish 0.0.27+432 success https://github.com/zautke/abmex-design-system/actions/runs/50856858764 — registry ok (npm normalises to 0.0.27: ui and themes present, `latest` = 0.0.27, provenance https://slsa.dev/provenance/v1). Note: tag/package.json carry build metadata `+432`, which CLAUDE.md says trunk versions must not have.
- publish 0.0.28+436 success https://github.com/zautke/abmex-design-system/actions/runs/50870468380 — registry ok (npm resolves build metadata to 0.0.28; ui+themes present, latest=0.0.28, provenance slsa.dev/provenance/v1)
- correction to the 0.0.25 and 0.0.27 lines above: the `+N` build metadata on trunk versions is correct under the org workflow SSoT (effective 2026-12-19; `CLAUDE.md` § Versions); the routine judged it against the superseded release protocol.
- publish 0.0.31+458 success https://github.com/zautke/abmex-design-system/actions/runs/50926444943 — registry ok (npm normalizes version to 0.0.31; `latest` -> 0.0.31, provenance https://slsa.dev/provenance/v1)
- publish 0.0.32+478 success https://github.com/zautke/abmex-design-system/actions/runs/50931741635 — registry ok (ui+themes 0.0.32 present, `latest` -> 0.0.32, provenance https://slsa.dev/provenance/v1; all steps success)
- publish 0.0.34+493 success https://github.com/zautke/abmex-design-system/actions/runs/50939125455 — registry ok (ui+themes 0.0.34 present, `latest` -> 0.0.34, provenance https://slsa.dev/provenance/v1; all steps success)
- publish 0.0.35+524 success https://github.com/zautke/abmex-design-system/actions/runs/50963065183 — registry ok (ui+themes 0.0.35 present after CDN lag, `latest` -> 0.0.35, provenance https://slsa.dev/provenance/v1; all steps success)

## 2026-12-22

- publish 0.0.37+535 success https://github.com/zautke/abmex-design-system/actions/runs/50966805107 — registry ok (ui+themes 0.0.37 present, `latest` -> 0.0.37, provenance https://slsa.dev/provenance/v1; all steps success)

## 2026-12-24

- publish 0.0.39+568 success https://github.com/zautke/abmex-design-system/actions/runs/51617183443 — registry ok (ui+themes 0.0.39 present, `latest` -> 0.0.39, provenance https://slsa.dev/provenance/v1; all steps success)

## 2026-12-26

- publish 0.0.40+588 success https://github.com/zautke/abmex-design-system/actions/runs/52066261389 — registry ok (ui+themes 0.0.40 present, `latest` -> 0.0.40, provenance https://slsa.dev/provenance/v1; all steps success)
- publish 0.0.41+600 success https://github.com/zautke/abmex-design-system/actions/runs/52069230837 — registry ok (ui+themes 0.0.41 present, `latest` -> 0.0.41, provenance https://slsa.dev/provenance/v1; all steps success)

## 2026-12-27

- publish 0.0.42+611 success https://github.com/zautke/abmex-design-system/actions/runs/52074043726 — registry ok (ui+themes 0.0.42 present, `latest` -> 0.0.42, provenance https://slsa.dev/provenance/v1; all steps success)
