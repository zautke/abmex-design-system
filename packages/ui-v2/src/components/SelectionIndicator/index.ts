// CF-32: one entry per component (`@abmex/ui-v2/SelectionIndicator`).
export { SelectionIndicator, selectionIndicatorVariants } from './SelectionIndicator';
export type { SelectionIndicatorProps, SelectionIndicatorOwnProps } from './SelectionIndicator';
// RAC's contexts for SelectionIndicator, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { SelectionIndicatorContext } from 'react-aria-components/SelectionIndicator';
