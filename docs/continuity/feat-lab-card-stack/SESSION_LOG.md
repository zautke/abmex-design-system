# Session log — feat/lab-card-stack (newest first)

## 2026-12-22, session 8393e537 (largo, Claude Fable 5.2)

- **Evening.** Peer-link discussion with the owner: why the kb board plus Monitor cost requests for nothing; corrected vocabulary (waiting and acting, harness input events); pub-sub on Redis Streams chosen as the likely transport. Written to kb `protocols/agent-peer-communication/Peer link sub-session 2026-12-22 — …`. Parked.
- **adagio run.** First-ever render reproduced the owner's "first step choppy": 15 dropped frames, 64 ms main-thread task at the start. Idle rehearsal added (`10cec8b`); 0 dropped in 2 valid launches after. 12 of 16 adagio launches void (click missed).
- **Skill.** `~/.agents/skills/profiling-browser-animations/` created (SKILL.md, README, 3 scripts, 6 resources, 4 examples, 5 screenshots). Uncommitted in dot-agents.
- **kb notes.** Protocol, runbook, retrospective (with addendum), run ledger with two runs.
- **DevTools track** in the owner's default Chrome profile: Performance and Animations panels; found the narrow-window scrollbar and layout shift; left DevTools undocked.
- **CDP track on largo.** 31 launches. All animations composited. Intermittent GPU-process stall on early cold launches, unexplained. `4151fab`.
- **Monitor parity research** for Codex (Opus agent, at the owner's request via the peer): `codex queue` is the only outside input.
- **kb curation.** Four Sonnet agents audited 179 notes; three executed: 65 archived, 2 duplicates deleted (redirect stubs left), 3 consolidated notes written. Extraction folder preserved in place by owner ruling.
- **Theming.** Spike showed hand-written tokens plus `@theme inline` compile on Tailwind 4.3.5. Draft protocol in kb. Owner approved the direction.
- **Governance.** Research note on flat components and dot parts; board opened with the Codex peer; proposals G1 to G7 posted.
- **Build.** CardStack, Card, PageDots, panel, stories, tokens (`100ab82` and earlier).
