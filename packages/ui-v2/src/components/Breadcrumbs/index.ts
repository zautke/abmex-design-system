// CF-32: one entry per component (`@abmex/ui-v2/Breadcrumbs`). CF-05: component and recipe.
export { Breadcrumbs, breadcrumbsVariants } from './Breadcrumbs';
export type * from './Breadcrumbs';
// RAC's contexts for Breadcrumbs, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { BreadcrumbsContext } from 'react-aria-components/Breadcrumbs';
