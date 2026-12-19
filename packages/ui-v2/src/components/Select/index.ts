// CF-32: one entry per component (`@abmex/ui-v2/Select`). CF-05: compound and recipe.
export { Select, selectVariants } from './Select';
export type {
  SelectProps,
  SelectOwnProps,
  SelectLabelProps,
  SelectTriggerProps,
  SelectValueProps,
  SelectIndicatorProps,
  SelectPopoverProps,
  SelectListBoxProps,
  SelectDescriptionProps,
  SelectFieldErrorProps,
} from './Select';
// RAC's contexts for Select, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { SelectContext, SelectStateContext, SelectValueContext } from 'react-aria-components/Select';
