// CF-32: one entry per component (`@abmex/ui-v2/CheckboxGroup`). CF-05: compound and recipe.
export { CheckboxGroup, checkboxGroupVariants } from './CheckboxGroup';
export type * from './CheckboxGroup';
// RAC's contexts for CheckboxGroup, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { CheckboxGroupContext, CheckboxGroupStateContext } from 'react-aria-components/CheckboxGroup';
