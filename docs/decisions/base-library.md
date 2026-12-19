# Base library

Ruled by the owner on 2026-12-06. This is the one written decision on the base library; it is changed only by a new owner ruling recorded here.

## Decision

1. **Behaviour and accessibility come from React Aria Components.** This is the base library. It is not swapped for Radix, Base UI or hand-written behaviour.
2. **HeroUI v3 is a replaceable styled layer on top of it**, not the base. A component may use a HeroUI component; nothing in the system's public contract may depend on HeroUI's names, classes or props.
3. **The system's own base layer is the Base Component Contract** (`as`, `unstyled`, `slots`, `slotProps`, `ComponentDefaultsProvider`; `packages/ui/src/primitives/foundation/contract.tsx`). Compounds are built from base-layer components. Where the Base Component Contract and `SPEC.md` disagree (CF-06, CF-07, CF-11), the Base Component Contract wording wins; every other spec row stands.
   *2026-12-08 (owner):* for `@abmex/ui-v2` the base layer is [Base Component Contract 1.0](base-component-contract-1.0.md), written on React Aria Components; it replaces `as` on RAC-wrapped components with RAC `render` and exported recipes, and narrows `slots` / `slotProps`. Revision 0.9 above stays in force for `@abmex/ui` v1 until cutover.
4. **A component leaves HeroUI one at a time**, and only when HeroUI blocks the Base Component Contract for that component. There is no bulk migration.

## Enforcement

`scripts/check-governance.mjs` rule `heroui-import` counts import statements from `@heroui/*` in `packages/ui/src`. The count on 2026-12-06 is 21 files, 21 statements. It may only fall. A new general-purpose component that wraps a HeroUI component raises the count and therefore needs the baseline raised in the same pull request, with the reason stated in the description; that is the one sanctioned way the count grows.

## Why

The evaluation is in the knowledge base note `projects/shared-design-system/decision-memo-base-library-heroui-evaluation-2026-12-03`. In short: HeroUI v3 is stable, Apache 2.0 and built on React Aria Components; 21 of 62 component files use it; the system's strongest components (the Tabs family) do not use it at all, which shows the exit is cheap per component.
