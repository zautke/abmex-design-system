// CF-32: one entry per component (`@abmex/ui-v2/Label`).
export { Label, labelVariants } from './Label';
export type { LabelProps, LabelOwnProps } from './Label';
// RAC's contexts for Label, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { LabelContext } from 'react-aria-components/Label';
