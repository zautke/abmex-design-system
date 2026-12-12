// CF-32: one entry per component (`@abmex/ui-v2/SearchField`). CF-05: compound and recipe.
export { SearchField, searchFieldVariants } from './SearchField';
export type * from './SearchField';
// RAC's contexts for SearchField, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { SearchFieldContext } from 'react-aria-components/SearchField';
