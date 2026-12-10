# abmex-design-system — agent instructions

## Governance (read before touching a component, token or theme)

**Onboard first.** Every session that touches the design system starts by following `docs/governance/ONBOARDING.md` (the `abmex-onboarding` skill triggers it). Its first step is `docs/governance/TERMS.md`, the word stock every agent uses.

`docs/governance/` holds the rules of the organization's one design system: `PRINCIPLES.md`, `GOVERNANCE.md` (change classes, donor intake, consumer rules), `STYLEGUIDE.md` (placement, naming, shape, styling, accessibility, tests), `TOKENS.md`, `ENFORCEMENT.md` (which rules have a check that runs) and `INTAKE.md` (donor backlog). Status: proposed 2026-12-03; open owner decisions D1 to D8 are listed at the end of `GOVERNANCE.md`.

- `pnpm check` starts with `node scripts/check-governance.mjs`, a ratchet: existing violations are counted in `scripts/governance-baseline.json` and may only decrease. Never edit the baseline to admit a new violation; after fixing one, run `node scripts/check-governance.mjs --update`.
- A pull request that edits `package.json` scripts or a workflow says so in its description and keeps `ENFORCEMENT.md` true. Gates are never dropped as a side effect of a merge.

## ⛔ Versions and dist-tags (user correction 2026-10-26, restated 2026-11-07)

Protocol: `docs/protocols/RELEASE_PROTOCOL.md` (Merlyn-derived). Read it before every bump, commit, merge, tag or publish.

| Branch | Version | npm dist-tag |
|---|---|---|
| `development` | exactly `MAJOR.MINOR.PATCH`; merge bumps MINOR | `latest` |
| `main` | exactly `MAJOR.MINOR.PATCH`; promotion bumps MAJOR | `latest` |
| other branches | `MAJOR.MINOR.PATCH.BUILD-<branchLabel>` (npm field: `MAJOR.MINOR.PATCH-<branchLabel>.BUILD`) | `<branchLabel>`, release event only |

No `next` dist-tag exists. `publish.yml` fails a trunk publish whose version is not three numbers.

## Publish

- Publishing runs on push to `main` and on `release: published` via `.github/workflows/publish.yml`. Both packages are versioned in lockstep; bump `packages/ui/package.json` and `packages/themes/package.json` together or only one ships.
- **If you trigger a publish from a local session, you are the consumer.** Wait and react yourself:
  ```bash
  RUN=$(gh run list -w publish.yml -L1 --json databaseId -q '.[0].databaseId')
  gh run watch "$RUN" --exit-status           # blocks until done
  gh run view "$RUN" --json conclusion -q .conclusion   # watch can exit 0 on a failed run; read this too
  for i in 1 2 3 4 5 6; do npm view @abmex/ui@<version> version && break; sleep 20; done  # CDN lag ~2 min
  ```
  On failure: `gh run view "$RUN" --log-failed`, fix, re-run. Do not report the publish done from build/test output alone.
- **Cloud consumer (push, no polling):** Claude Code routine `abmex post-publish` (`trig_01GAjDCke5pxZyXYuTMSA3AA`, https://claude.ai/code/routines/trig_01GAjDCke5pxZyXYuTMSA3AA) is fired by a GitHub `release.published` trigger on this repo (webhook trigger `374f1380-a019-4d81-8026-01ddb9cf5a43`). publish.yml creates one release per package after a successful publish, so the `@abmex/ui@<v>` release is the success signal; the routine ignores the `@abmex/themes@<v>` twin. It verifies registry + provenance and opens a `chore(release): record publish <v>` PR. Failure runs produce no release, so the local consumer above is the failure path. **Requires the Claude GitHub App installed on this repo** (https://github.com/apps/claude); `/web-setup` alone does not deliver webhooks. Routine GitHub triggers support only `pull_request` and `release` (docs, 2026-10-22); `workflow_run` is silently never delivered. Prompt: `docs/routines/post-publish.md`. Debug: `RemoteTrigger list_runs` / `get_run_log`.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
