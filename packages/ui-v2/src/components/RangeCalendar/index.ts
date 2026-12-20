// CF-32: one entry per component (`@abmex/ui-v2/RangeCalendar`). CF-05: component and recipe.
export { RangeCalendar, rangeCalendarVariants } from './RangeCalendar';
export type * from './RangeCalendar';
// RAC's contexts for RangeCalendar, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { RangeCalendarContext, RangeCalendarStateContext } from 'react-aria-components/RangeCalendar';
