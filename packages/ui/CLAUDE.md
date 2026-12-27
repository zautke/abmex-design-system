# FROZEN: change nothing in this directory

`@abmex/ui` has been frozen by the owner since 2026-12-08. No code, no stories, no tests, no version, no publish, no new consumer. `scripts/check-governance.mjs` (first step of `pnpm check`, and CI) fails on any difference.

You are here because you need something from this package? Port it to `packages/ui-v2`:

1. Read kb `OrgPolicies`, kb `concept/Composable Compound Components` and `docs/decisions/base-component-contract-1.0.md`.
2. Write the component's requirement first.
3. Rebuild it from `@abmex/ui-v2` components on React Aria Components. Do not copy this package's structure.

Only the owner can lift the freeze.
