// CF-32: one entry per component (`@abmex/ui-v2/Calendar`). CF-05: component and recipe.
export { Calendar, calendarVariants } from './Calendar';
export type * from './Calendar';
// RAC's contexts for Calendar, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { CalendarContext, CalendarStateContext } from 'react-aria-components/Calendar';
