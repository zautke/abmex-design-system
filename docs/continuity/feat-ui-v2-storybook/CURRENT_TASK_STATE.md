# Current task state — feat/ui-v2-storybook

Updated: 2026-12-08 (largo, lead Claude Fable 5.2; implementation agents Claude Opus)

## Resume here

**Next task (owner, 2026-12-08):** refine the Composable Compound Components (CCC) model and the Base Component Contract so they layer on top of React Aria Components (RAC), then rewrite the base `@abmex/ui-v2` components to conform. This is phase C then D of the design. The contract text is a class 3 change: owner approves it before components are built on it.

- Design (approved with changes): `docs/superpowers/specs/2026-12-08-ui-v2-and-storybook-design.md`.
- Worktree `/Volumes/FLOUNDER/dev/abmex-ui-v2`, branch `feat/ui-v2-storybook` @ `fe58f08`, pushed. No draft PR opened yet: open one into `development` with the first code commit.
- Start by reading: kb `concept/Composable Compound Components` (CCC-1..6), kb `projects/design-system/donor-component-extraction-parent/Base Component Contract` (incl. its 2026-12-07 "wholesale rewrite pending" section), `specification/SPEC.md` + `features.json` (CF-01..32), `docs/decisions/base-library.md` (D9: RAC is the base, HeroUI replaceable), `packages/ui/src/primitives/foundation/contract.tsx` (contract 0.9, v1), `specification/prototype/Disclosure/`.
- Then: implementation plan via superpowers:writing-plans, hand to an Opus agent, monitor it with a deadline.

## Running / environment

- Storybook dev server on largo, port 43188, started from the main checkout (`/Volumes/FLOUNDER/dev/abmex-design-system`, `development` @ `2c83443`). Owner uses it. Stop only when the owner says so.
- adagio container `abmex-storybook` serves the 0.15.0 static build at `http://adagio.local:43189`.
- **adagio sshd unreachable** since ~2026-12-08T03:00Z (port 22 closed, ping and HTTP fine). `docker --context adagio-ssh` deploys blocked until it returns.
