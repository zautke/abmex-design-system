# Tasks — feat/ui-v2-storybook

- [x] Design, contract 1.0 (OD-1..7), CCC refinement in kb
- [x] ui-v2: every RAC 1.23.0 export, generic components, Toast alpha /experimental, gaps closed
- [x] Checks: axe styled+unstyled, SSR=hydrated, story index, controls, code snippet, 120-line rule, abmex-* className docgen
- [x] 0.17.0 released (PR #35); 0.18.0 released (PR #8, @abmex/ai)
- [x] ABMEX/AI group with 32 v1 stories (`039eac9`); Storybook MCP (`3c12a45`, `5c820fa`); className docs fix (`b91228e`)
- [ ] Merge development 0.18.0 into feat/ui-v2-storybook
- [ ] Owner: three foundation questions; ABMEX/AI placement of the 15 kept in UI
- [ ] Phase E: rebuild AI components in @abmex/ai on ui-v2
- [ ] Owner's-Chrome live run of PR #34; ready for review; merge; release 0.19.0; records; adagio redeploy
- [ ] Owner approves `storybook-mcp` in Claude Code
- [ ] Follow-ups: ImageTile badge contrast (dark Phosphor); ToolsPanel key fields light grey in CEV dark (unchecked); Phosphor reset selector so it can nest inside CEV (themes change); inline Dialog `aria-describedby` check in a real browser; flaky-under-load vitest timeouts (ScrollableTabStrip, ComboBox, DateRangePicker at 5 s); `tests/browser/tabs.test.mjs` known failure `140 !== 5000`; optional `pnpm storybook:deploy`; published-Storybook MCP needs `@storybook/mcp` handler (nginx can't serve /mcp)
