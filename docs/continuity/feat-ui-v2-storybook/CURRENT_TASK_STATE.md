# Current task state — feat/ui-v2-storybook

Updated: 2026-12-09 ~23:00 MST (largo; lead Claude Fable 5.2). Written before compaction on the owner's order.

## Resume here

- **development** is at `63d45b0` = **0.18.0** (PR #8 `@abmex/ai` 0.1.0 persistence package merged today). 0.17.0 = PR #35 (rem tokens, Storybook controls, ABMEX/UI group). 0.16.0 was never released.
- **PR #34** `feat/ui-v2-storybook` (this worktree, `/Volumes/FLOUNDER/dev/abmex-ui-v2`), head `b91228e`, **draft**, not merged. Contains: Base Component Contract 1.0 (approved, OD-1..7), `@abmex/ui-v2` (every RAC 1.23.0 export + generic components, 0.17.0 lockstep), Toast alpha under `/experimental`, story checks (axe styled+unstyled, SSR=hydrated, story index, controls, code snippet, 120-line snippet rule, abmex-* className docgen check), code panel on every story, ABMEX/AI group (32 v1 stories moved, `039eac9`), Storybook MCP (`@storybook/addon-mcp` 11.0.3, `3c12a45`), `.mcp.json` project registration (`5c820fa`).
- **Next steps, in order:**
  1. Merge `origin/development` (0.18.0, brings `packages/ai`) into this branch; resolve; `pnpm check` + `pnpm test:storybook`.
  2. Get the owner's answers (below), apply them in the foundation (`packages/ui-v2/src/contract/`).
  3. **Phase E:** rebuild the AI-domain components in `@abmex/ai` (`packages/ai/src/components/<Name>/`) from `@abmex/ui-v2` parts; each replaces its v1 story under `ABMEX/AI/<Family>`. Implementation by a Claude Opus agent, monitored.
  4. Owner's-Chrome live run of PR #34, mark ready, review bots, merge, release (next MINOR = 0.19.0), all release record surfaces, redeploy the adagio container.

## Owner answers 2026-12-10

- Chat*LayoutContainer stay in ABMEX/AI; phase E first writes their decomposed generic base components to `ui-v2` (the current head); the AI versions compose them. ABMEX/UI (v1) is frozen, kept only for current consumers until cutover.
- Storybook MCP registered at **user scope** (`storybook-mcp` → `http://localhost:43188/mcp`, connected); sessions and agents get the tools after the owner restarts Claude Code.
- Governance and decision documents are root-level Storybook doc pages at the top of the sidebar (`b0797b6`, `apps/storybook/src/docs/`).

## Open owner questions

1. **Foundation (gate PR #34 merge):** (a) defaults: per-component contexts (S2 model, lead recommends) vs the global `ComponentDefaultsProvider`; (b) `abmex-*` classes identity-only (recommended) vs shipped stylesheet; (c) `className`/`style`/`render` pass-through (recommended) vs restricted styles API.
2. **ABMEX/AI placement (partly answered: layout containers stay in AI):** the lexicon rule kept 15 Merlyn components in ABMEX/UI (CodeBlock, FileList, ImageGallery, ImageTile, JsonInspectorRow, MarkdownRenderer, ScrollResumeButton, SystemNoticeRow, TaskList, ApprovalRequest, CornerRemoveButton, SecretsList, SecretKeyInput, JsonConfigEditor, useReadlineKeys). Lead suggests moving ApprovalRequest, TaskList, SystemNoticeRow to AI; owner has not answered.

## Running / environment

- **Storybook dev server on largo :43188** (pid 51210, detached nohup, started by the ai-stories agent from this worktree; log `apps/storybook/.storybook-dev.log`, git-excluded locally). Serves `/mcp` (Storybook MCP). Owner uses it; leave it up.
- **adagio container** `abmex-storybook` at `http://adagio.local:43189` serves **0.17.0** (redeployed 2026-12-09). adagio sshd works again. Deploy: build on largo, then `docker --context adagio-ssh compose up -d --build` in `apps/storybook` with a temporary `DOCKER_CONFIG` containing only `cli-plugins/docker-compose` and `contexts` (the user's `~/.docker/config.json` names a missing `osxkeychain` helper; `cli-plugins/docker-buildx` is a dangling OrbStack link).
- No agents running. All other worktrees for this effort removed (`abmex-docgen-rem`, `abmex-pr8`).
- Claude Code: project MCP `storybook-mcp` → `http://localhost:43188/mcp` is **pending the owner's approval** in Claude Code.
