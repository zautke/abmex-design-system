# Plans — feat/lab-card-stack

## Goal

Ship `CardStack` as a lab item of `@abmex/ui-v2` (Storybook only, not exported, not published), with the standalone `Card` and `PageDots`, generic motion tokens, and a measured, smooth transition. Then turn the profiling experience into an evolving skill.

## Facts in force (2026-12-22)

- Lab stage: owner ruling, `packages/ui-v2/src/lab/`, no consumer needed. Not yet in `GOVERNANCE.md` (proposal G4).
- Engine: native Web Animations API, one animation per property per card (`translate`, `rotate`, `scale`), owner-approved. No new dependency.
- Composition: flat and reusable first; `Stage` is the only root-bound part (owner direction; proposal G1). CardStack keeps its state in `useCardStack` and its own context (proposal G2; CCC-9 as written forbids it).
- All eleven animations of a step are composited (0 composite failures, measured).
- Performance fixes in place: no opacity in the normal step; far cards not drawn; `overflow: clip` with a clip margin on the root; `data-animating` written to the element; idle rehearsal of the step.

## Phases

1. Done: component, stories, panel, tokens, Tailwind bump, profiler, two profiling runs, evidence.
2. Next: component tests; Storybook step; release commit; review; merge.
3. After: theming overhaul on its own branch (merges first if the owner keeps that order); skill committed and made evolving.

## Non-goals

- The peer-link transport (Redis Streams). Parked in kb; another agent owns the production build.
- Publishing CardStack. Graduation to `experimental` is a later class 2 change.
