// CF-32: one entry per component (`@abmex/ui-v2/Separator`).
export { Separator, separatorVariants } from './Separator';
export type { SeparatorProps, SeparatorOwnProps } from './Separator';
// RAC's contexts for Separator, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { SeparatorContext } from 'react-aria-components/Separator';
