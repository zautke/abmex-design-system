# Instructional insights — feat/ui-v2-storybook

- **BSD `find -newermt '-5 minutes'` silently matches nothing on macOS.** A stall monitor built on it reports false stalls. Use a working-tree fingerprint (`git status --porcelain` + `stat -f '%m'`) instead. (2026-12-07)
- **Vendored code stays unedited by transforming at build time.** Storybook's Vite `transform` plugin put Adobe's kit CSS in a cascade layer and rewrote `prefers-color-scheme` to `data-mode`; the same hook can rewrite px to rem. `titlePrefix` in `main.ts` stories entries retitles vendored stories without touching them.
- **Docs-page preview frames need the story's tokens:** Storybook paints `.sbdocs-preview` white; give it `var(--bg)`/`var(--fg)` from `<html>`'s `data-mode`/`data-theme`.
- **Ask about the deliverable, not the wording.** "No components in ABMEX" meant "ABMEX should mirror React Aria", not an empty sidebar; checking the live index first avoided chasing a non-bug.
- **Builder check pays:** a fresh-agent read of the design surfaced publish wiring for a new package that `ai` depends on, vendored px volume (895 values) and proxy write exposure — none were in the first draft.
- **Agent messages cross:** a subagent's idle report often predates the lead's latest instruction. Before resending, check the worktree (`git log`, `git status`) for whether the instruction landed; resend at most once with a one-line wake.
- **Regression tests for review fixes:** prove each test fails on the old code by stashing only the source file, running the test, then restoring. Cheap and convincing in the PR reply.
- **Version stamps on long-lived PRs go stale:** when development moves past a PR's stamped version, merge development into the PR and restamp to the next unclaimed MINOR; say so in the changelog.
