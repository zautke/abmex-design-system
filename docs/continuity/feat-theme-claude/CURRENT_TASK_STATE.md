# Current task state: feat/theme-claude

Updated: 2026-12-26 (largo, Claude Opus 5.6, chatgpt-index session `970b67b5`)

## Where we are

- Branch `feat/theme-claude`, worktree `.worktrees/theme-claude`, draft [PR #75](https://github.com/zautke/abmex-design-system/pull/75). Code complete at `300a006`, CI pass.
- **Not done:** no Codex review yet, no release commit, no Storybook deployment, not merged, not published.
- `development` has moved to `4efb056` (publish records only) since the branch was cut from `0cf5441`. npm latest: themes, ui, ui-v2 0.0.39, ai 0.0.5, search 0.0.1. Next free patch is 0.0.40; nobody had claimed it on 2026-12-26.

## Waiting for the owner

1. **Release with these colours?** Six were moved to the nearest passing shade of the same hue: dark muted text `#97958c` to `#aaa79e`, light muted text `#6b6b6b` to `#656565`; light primary `#da7758` to `#af5032`, danger `#ff5c5f` to `#ce2a38`, success `#37c75a` to `#047e2e`, emphasis `#8f6bd9` to `#7c57c3`; light info `#1f6fb7`, from the dark blue `#5aa6f2`, because the light screenshot has no blue. The owner has seen the preview and the demo page and has not answered.
2. **Remove pure white from `cev` too?** It breaks the new rule and is exempt for now; changing it slightly alters claude-export-viewer.

Do not merge or publish before the answer to 1.

## Resume after a yes

1. Read new `CHANGELOG.md` entries on `origin/development` and the shared blackboard; claim 0.0.40 there.
2. Merge `origin/development`; set themes, ui and ui-v2 to the claimed patch; add the `Release X.Y.Z` line to this task's changelog section; commit, push.
3. Storybook step: delegate to `storybook-curator` with the worktree, the branch and the list in `TASKS.md`.
4. Mark ready, comment `@codex review`, triage findings.
5. Merge, `storybook_release.py --verify` on `development`, tag `@abmex/{themes,ui,ui-v2}@X.Y.Z+N`, run `publish.yml` from `development`, poll npm.
6. Four release records, pull on adagio, delete branch and worktree, remove the "until it is merged" line from the kb note `protocol-theme-demo`.
