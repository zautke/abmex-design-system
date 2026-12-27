// CF-32: one entry per component (`@abmex/ui-v2/Table`). CF-05: component and recipe.
export { Table, tableVariants } from './Table';
export type * from './Table';
// RAC's contexts for Table, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { TableColumnResizeStateContext, TableContext, TableStateContext } from 'react-aria-components/Table';
