// @abmex/ui-v2: components on React Aria Components, Base Component Contract 1.0
// (docs/decisions/base-component-contract-1.0.md). Prefer the per-component
// entries (`@abmex/ui-v2/Button`) when bundle size matters (CF-32).
export { ComponentDefaultsProvider, OrphanPartError, ORPHAN_PART } from './contract/contract';
export type { ComponentDefaults, StyleContract } from './contract/contract';
export * from './components/Button';
export * from './components/Disclosure';
