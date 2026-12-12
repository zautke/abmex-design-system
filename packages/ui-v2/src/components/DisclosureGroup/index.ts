// CF-32: one entry per component (`@abmex/ui-v2/DisclosureGroup`). CF-05: component and recipe.
export { DisclosureGroup, disclosureGroupVariants } from './DisclosureGroup';
export type * from './DisclosureGroup';
// RAC's contexts for DisclosureGroup, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { DisclosureGroupStateContext } from 'react-aria-components/DisclosureGroup';
