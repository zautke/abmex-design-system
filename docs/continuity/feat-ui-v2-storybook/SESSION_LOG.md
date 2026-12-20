# Session log — feat/ui-v2-storybook (newest first)

## 2026-12-09 — lead Claude Fable 5.2, largo (session 92688b21, continued)

- Docgen/rem PR #35 → 0.17.0 (`3aeffca`), live run in owner's Chrome; adagio container redeployed to 0.17.0 after sshd returned.
- Contract agent finished phase D (Toast moved to /experimental as alpha; RAC id exceptions accepted; palette stays in ThemeEditor), merged development 0.17.0 into PR #34 (`89e2dd6`).
- Owner orders: code block on every story (`e803e79`, `fa785e4` with 120-line rule); ABMEX/AI group with the Merlyn components (`039eac9`: 32 moved, 15 kept in UI by the lexicon rule, owner question open); Storybook MCP (`3c12a45`, `.mcp.json` `5c820fa`); className docs show abmex-* (`b91228e`).
- Owner: confirm adagio pushed, then merge PR #8 first. adagio `feat/ai-persistence` matched origin; merged development, stamped 0.18.0 (`d8aac0d`); fixed 3 Graphify + 1 Codex findings myself (`74d1a9e`, `d1ddf1f`), pr8-review agent fixed 10 Copilot + 1 Codex (`f6f1a2e`, `757a4fd`, `2273a45`, `b4b9ae1`, `6e5dbdc`); Codex clean; merged `63d45b0` = 0.18.0; all release records written.
- Research note in kb: `projects/shared-design-system/research/research-how-a-base-component-is-composed-on-react-aria-sota-2026-12-08`.

## 2026-12-08 — lead Claude Fable 5.2, largo (session 92688b21)

- Owner asked (2026-12-07 night): ABMEX has "no components" (meaning: should mirror React Aria), typography/everything in rem and responsive, docgen controls everywhere, a kb Styleguide via a KbNote component.
- Answers gathered: one ABMEX component per RAC component; rem with same values, clamping later; package split. Checked GitHub: PR #8 `feat/ai-persistence` creates `@abmex/ai` 0.1.0 (persistence only); no branch moves components. adagio unreadable (sshd down).
- Owner ruling: build in `@abmex/ui-v2`, nothing breaks, cutover drops the suffix. Contract first, then components, one plan. Placement by rule (generic → ui-v2, AI → ai).
- Design `docs/superpowers/specs/2026-12-08-ui-v2-and-storybook-design.md`; builder check raised 6 questions, 5 settled as lead calls, 1 asked (placement).
- Owner 2026-12-08: three ABMEX groups (UI, UI-v2, AI); drop kb Styleguide, KbNote and kb proxy; next task after compaction = refine CCC + Base Component Contract on RAC, then rewrite base ui-v2 components.
- Earlier the same session (2026-12-07): Storybook demo site shipped as 0.15.0 (PR #33, merge `2c83443`), container on adagio:43189, screenshot gallery artifact https://claude.ai/artifact/4HAx5xgQ6tHPYkuv32joyV.

- 2026-12-10: React Aria MCP (`pnpm --silent dlx @react-aria/mcp@1.2.1`) at user scope and in `.mcp.json`; Storybook 11.0.3 skills (6) and React Aria skill installed in `.claude/skills` + `.agents/skills` (`f25e640`). Both MCP servers connected; tools reach a session only after a Claude Code restart. Storybook docs say skills and addon-mcp duplicate each other; owner asked for both.
