# Remember — feat/ui-v2-storybook

Branch-specific durable facts. General repo facts: `../REMEMBER.md`.

- **Nothing breaks before cutover.** `@abmex/ui` v1 is frozen; all new primitives go in `@abmex/ui-v2`; cutover (rename to `ui`) only on the owner's word. (owner 2026-12-08)
- **Placement:** AI lexicon/wiring → `@abmex/ai`; everything generic → `@abmex/ui-v2` (Button, Text, Icon, Tabs, layout containers, CodeBlock, MarkdownRenderer, ThemeToggle…). One-per-RAC-component is the floor of `ui-v2`, not its limit. (owner 2026-12-08)
- **No kb Styleguide, KbNote or kb proxy.** Dropped by owner 2026-12-08; do not reintroduce.
- **rem, not clamp.** Same computed values at a 16px root; device-size clamping is a later, separate task. (owner 2026-12-07)
- **Contract 1.0 is class 3:** owner approves the text before components are built on it.
- **kb MCP from a browser:** `https://kb.braisenly.com/mcp` answers `initialize` without auth but 403s CORS preflight (fact checked 2026-12-08; relevant only if kb access from a page ever returns).
- **Two Chromes on largo:** the owner's (pid of `/Applications/Google Chrome.app` with Default profile = me@lukezautke.com) and a chrome-devtools-mcp automation Chrome (`--user-data-dir=~/.cache/chrome-devtools-mcp/chrome-profile`). `open -a` and AppleScript can hit the automation one. To open a URL in the owner's Chrome: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --profile-directory=Default <url>`.
- **@abmex/ui@1.0.0 exists on npm** (earlier promotion) while `development` is at 0.15.0. Next development release: 0.16.0 is claimed by PR #8; check tags and npm before bumping.
