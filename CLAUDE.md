# abmex-design-system — agent instructions

## ⛔ Read first: OrgPolicies and MessageBoard

Before the first action, **every** session, subagent and agent-team member has read both kb root notes (project `master-kb`): **`OrgPolicies`**, the index of all fundamental protocols, and **`MessageBoard`**, the org-wide broadcast board. Start hooks inject them; if you do not see them, read them now with kb `bm_read`. Put "Read kb `OrgPolicies` and `MessageBoard` first" at the top of every subagent brief. This is not negotiable.

## ⛔ `@abmex/ui` (`packages/ui`) is FROZEN

Owner, 2026-12-08, restated 2026-12-26. Change nothing under `packages/ui`: no code, stories, tests, version or publish, and no new consumer. What you need from it is ported to `packages/ui-v2`: requirement first, composed from ui-v2 components on the Composable Compound Components (CCC) rules (kb `concept/Composable Compound Components`, `docs/decisions/base-component-contract-1.0.md`). `node scripts/check-governance.mjs` fails on any change there. When a check refuses your component, fix the component; an exemption needs the owner's word.

## Governance (read before touching a component, token or theme)

**Onboard first.** Every session that touches the design system starts by following `docs/governance/ONBOARDING.md` (the `abmex-onboarding` skill triggers it). Its first step is `docs/governance/TERMS.md`, the word stock every agent uses.

`docs/governance/` holds the rules of the organization's one design system: `PRINCIPLES.md`, `GOVERNANCE.md` (change classes, donor intake, consumer rules), `STYLEGUIDE.md` (placement, naming, shape, styling, accessibility, tests), `TOKENS.md`, `ENFORCEMENT.md` (which rules have a check that runs) and `INTAKE.md` (donor backlog). Status: proposed 2026-12-03; open owner decisions D1 to D8 are listed at the end of `GOVERNANCE.md`.

- `pnpm check` starts with `node scripts/check-governance.mjs`, a ratchet: existing violations are counted in `scripts/governance-baseline.json` and may only decrease. Never edit the baseline to admit a new violation; after fixing one, run `node scripts/check-governance.mjs --update`.
- A pull request that edits `package.json` scripts or a workflow says so in its description and keeps `ENFORCEMENT.md` true. Gates are never dropped as a side effect of a merge.

## ⛔ Versions, branches and release (org SSoT, effective 2026-12-19)

The rules are kb `protocols/release/protocol-org-wide-branch-and-version-policy-development-and-main`. Read it before every branch, commit, merge, version bump, tag or publish. It supersedes `docs/protocols/RELEASE_PROTOCOL.md`.

- Version `major.minor.patch.build`; package.json carries the npm projection `MAJOR.MINOR.PATCH+BUILD` (npm drops `+BUILD` on publish).
- **patch** bumps on every task merge into `development` (agents, automatic); **build** = commit number, written by `.githooks/pre-commit` (`scripts/git_build_stamp.py`, wired by `pnpm install`); **minor** and **major** only on the owner's request.
- `.githooks/post-commit` appends `N · <subject>` to the root `CHANGELOG.md` under the current task header (append-only).
- Worktrees only in the git-ignored `.worktrees/` inside this repo.
- One-time re-slot of 2026-12-19: every npm version moved down one slot (`X.Y.Z` → `0.X.Y`); mapping in `CHANGELOG.md`.
- `@abmex/themes` and `@abmex/ui-v2` move in lockstep; `@abmex/ai` and `@abmex/search` have their own lines; `@abmex/ui` is frozen at 0.0.42 and never moves. `scripts/check_packed_packages.py` (in `pnpm check`) fails when packed ui-v2 points at a themes version that lacks a file it or its consumers need.

## ⛔ Storybook before every release (owner, 2026-12-21)

A release depends on the Storybook step: `docs/governance/GOVERNANCE.md`, "The Storybook step". Published packages had moved on while the served Storybook stayed behind.

- Every change to a component, part, variant, state, hook, token or theme carries its stories in the same pull request.
- When the implementation is complete, delegate to the **`storybook-curator`** agent: worktree path, branch, changed items. It writes and tests the stories, deploys, verifies the live site and commits the receipt.
- Order: implementation, release commit (`development` merged in), Storybook step, ready pull request, merge, publish.
- `pnpm check:storybook-release` blocks ready pull requests and `publish.yml` while `apps/storybook/storybook-release.json` is stale. Never edit the receipt by hand.

## Publish

- Publishing runs on push to `main` and on `release: published` via `.github/workflows/publish.yml`. Bump `packages/themes/package.json` and `packages/ui-v2/package.json` together or only one ships. `@abmex/ui` is private and never published again.
- **If you trigger a publish from a local session, you are the consumer.** Wait and react yourself:
  ```bash
  RUN=$(gh run list -w publish.yml -L1 --json databaseId -q '.[0].databaseId')
  gh run watch "$RUN" --exit-status           # blocks until done
  gh run view "$RUN" --json conclusion -q .conclusion   # watch can exit 0 on a failed run; read this too
  for i in 1 2 3 4 5 6; do npm view @abmex/ui-v2@<version> version && break; sleep 20; done  # CDN lag ~2 min
  ```
  On failure: `gh run view "$RUN" --log-failed`, fix, re-run. Do not report the publish done from build/test output alone.
- **Cloud consumer (push, no polling):** Claude Code routine `abmex post-publish` (`trig_01GAjDCke5pxZyXYuTMSA3AA`, https://claude.ai/code/routines/trig_01GAjDCke5pxZyXYuTMSA3AA) is fired by a GitHub `release.published` trigger on this repo (webhook trigger `374f1380-a019-4d81-8026-01ddb9cf5a43`). publish.yml creates one release per package after a successful publish, so the `@abmex/ui-v2@<v>` release is the success signal; the routine ignores the other packages' releases. It verifies registry + provenance and opens a `chore(release): record publish <v>` PR. Failure runs produce no release, so the local consumer above is the failure path. **Requires the Claude GitHub App installed on this repo** (https://github.com/apps/claude); `/web-setup` alone does not deliver webhooks. Routine GitHub triggers support only `pull_request` and `release` (docs, 2026-10-22); `workflow_run` is silently never delivered. Prompt: `docs/routines/post-publish.md`. Debug: `RemoteTrigger list_runs` / `get_run_log`.
