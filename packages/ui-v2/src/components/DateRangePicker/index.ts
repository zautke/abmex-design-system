// CF-32: one entry per component (`@abmex/ui-v2/DateRangePicker`). CF-05: component and recipe.
export { DateRangePicker, dateRangePickerVariants } from './DateRangePicker';
export type * from './DateRangePicker';
// RAC's contexts for DateRangePicker, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { DateRangePickerContext, DateRangePickerStateContext } from 'react-aria-components/DateRangePicker';
