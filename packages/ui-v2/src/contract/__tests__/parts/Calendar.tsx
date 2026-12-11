// Docgen for Calendar's parts (see ./docs.ts).
import {
  type CalendarCellProps,
  type CalendarGridBodyProps,
  type CalendarGridHeaderProps,
  type CalendarGridProps,
  type CalendarHeaderCellProps,
  type CalendarHeadingProps,
  type CalendarMonthPickerProps,
  type CalendarStepProps,
  type CalendarYearPickerProps,
} from '../../../components/Calendar/Calendar';
import { Calendar } from '../../../components/Calendar/Calendar';
import type { Part } from './docs';

/**
 * `Calendar.Previous` (an ABMEX Button in RAC's `previous` slot, ghost and small by default):
 * moves the Calendar back one visible month. It renders only inside a Calendar; give it an `aria-label`.
 */
export const CalendarPrevious = Calendar.Previous as Part<CalendarStepProps>;
/**
 * `Calendar.Heading` (RAC CalendarHeading): the visible month and year of a Calendar, which RAC
 * keeps current and announces. It renders only inside a Calendar.
 */
export const CalendarHeading = Calendar.Heading as Part<CalendarHeadingProps>;
/**
 * `Calendar.Next` (an ABMEX Button in RAC's `next` slot, ghost and small by default):
 * moves the Calendar forward one visible month. It renders only inside a Calendar; give it an `aria-label`.
 */
export const CalendarNext = Calendar.Next as Part<CalendarStepProps>;
/**
 * `Calendar.MonthPicker` (RAC CalendarMonthPicker): jumps the Calendar to a month. RAC computes the
 * months and ABMEX renders them as an ABMEX Select unless `children` replaces it. It renders only inside a Calendar.
 */
export const CalendarMonthPicker = Calendar.MonthPicker as Part<CalendarMonthPickerProps>;
/**
 * `Calendar.YearPicker` (RAC CalendarYearPicker): jumps the Calendar to a year, `visibleYears` around the
 * current one, rendered as an ABMEX Select unless `children` replaces it. It renders only inside a Calendar.
 */
export const CalendarYearPicker = Calendar.YearPicker as Part<CalendarYearPickerProps>;
/**
 * `Calendar.Grid` (RAC CalendarGrid): the month's table of days in a Calendar. Given a function child it
 * renders the ABMEX GridHeader and GridBody itself; `offset` shows a later month. It renders only inside a Calendar.
 */
export const CalendarGrid = Calendar.Grid as Part<CalendarGridProps>;
/**
 * `Calendar.GridHeader` (RAC CalendarGridHeader): the row of weekday names in a Calendar Grid; its child
 * function renders one HeaderCell per weekday. It renders only inside `Calendar.Grid`.
 */
export const CalendarGridHeader = Calendar.GridHeader as Part<CalendarGridHeaderProps>;
/**
 * `Calendar.HeaderCell` (RAC CalendarHeaderCell): one weekday name in a Calendar GridHeader.
 * It renders only inside `Calendar.GridHeader`.
 */
export const CalendarHeaderCell = Calendar.HeaderCell as Part<CalendarHeaderCellProps>;
/**
 * `Calendar.GridBody` (RAC CalendarGridBody): the weeks of a Calendar Grid; its child function renders
 * one Cell per date. It renders only inside `Calendar.Grid`.
 */
export const CalendarGridBody = Calendar.GridBody as Part<CalendarGridBodyProps>;
/**
 * `Calendar.Cell` (RAC CalendarCell): one date of a Calendar, pressed to select it. RAC sets its state attributes
 * (selected, disabled, unavailable, outside month). It renders only inside `Calendar.GridBody` or a function-child Grid.
 */
export const CalendarCell = Calendar.Cell as Part<CalendarCellProps>;
