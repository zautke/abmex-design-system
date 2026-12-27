# Remember — feat/lab-card-stack

- 2026-12-22 · **Lab items** live in `packages/ui-v2/src/lab/<Name>/`, stories titled `ABMEX/UI-v2/Lab/<Name>`. `vite.config.ts` builds entries only from `components` and `experimental`, so lab is outside the package. Lab CSS is imported by `apps/storybook/src/storybook.css`.
- 2026-12-22 · **Governance ratchet** counts the string `px` in comments too. Write "pixel".
- 2026-12-22 · **`docs/verification/tailwind.md`** is generated: after a token change run `ABMEX_WRITE_MATRIX=1 pnpm vitest run packages/ui-v2/src/contract/tailwind-coverage.test.ts`.
- 2026-12-22 · **Motion tokens today** come from `packages/themes/src/motion.tokens.json` through `scripts/generate-platforms.mjs` and `src/phosphor/build/build.py`. The owner has ruled this goes away (hand-written CSS). Do not extend the generators further.
- 2026-12-22 · **Storybook ports.** 43188 is the standing dev server (another worktree, `development`, no CardStack). Use 43198 for a server from this worktree.
- 2026-12-22 · **Profiling rules.** Measure only inside the animation window. No `requestAnimationFrame` probe in the page. Zero presented frames means the click missed. Load average above 8 voids a run. Cold start is a rate over fresh launches. Full list: skill `profiling-browser-animations`.
- 2026-12-22 · **adagio.** A browser must be started in the logged-in session through a scheduled task with full paths for `pwsh.exe` and `uv.exe`, principal from `whoami`. Windows on the right half (`-x 1300`).
- 2026-12-22 · **The owner's Chrome.** Profile folder `Default` is the owner's profile; the avatar chip reads "Work". Stop any automation Chrome before using AppleScript. Never list other windows' URLs.
- 2026-12-22 · **Peer board.** Monitor is a bounded subscription; its 30-minute deadline is a notification that costs a request. Do not use it for a session-long link. Say "waiting" and "acting", never "sleep" and "wake".
- 2026-12-22 · **Owner's register.** Senior engineer: no beginner explanations, no anthropomorphic terms for the model. The cost is in the harness.
- 2026-12-22 · **Extraction skills** are paused, not dead: the whole kb folder `projects/design-system/donor-component-extraction-parent/` must be preserved in place.
