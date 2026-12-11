// Docgen for RangeCalendar's parts (see ./docs.ts).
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
import { RangeCalendar } from '../../../components/RangeCalendar/RangeCalendar';
import type { Part } from './docs';

/**
 * `RangeCalendar.Previous` (an ABMEX Button in RAC's `previous` slot, ghost and small by default):
 * moves the RangeCalendar back one visible month. It renders only inside a RangeCalendar; give it an `aria-label`.
 */
export const RangeCalendarPrevious = RangeCalendar.Previous as Part<CalendarStepProps>;
/**
 * `RangeCalendar.Heading` (RAC CalendarHeading): the visible month and year of a RangeCalendar, which RAC
 * keeps current and announces. It renders only inside a RangeCalendar.
 */
export const RangeCalendarHeading = RangeCalendar.Heading as Part<CalendarHeadingProps>;
/**
 * `RangeCalendar.Next` (an ABMEX Button in RAC's `next` slot, ghost and small by default):
 * moves the RangeCalendar forward one visible month. It renders only inside a RangeCalendar; give it an `aria-label`.
 */
export const RangeCalendarNext = RangeCalendar.Next as Part<CalendarStepProps>;
/**
 * `RangeCalendar.MonthPicker` (RAC CalendarMonthPicker): jumps the RangeCalendar to a month. RAC computes the
 * months and ABMEX renders them as an ABMEX Select unless `children` replaces it. It renders only inside a RangeCalendar.
 */
export const RangeCalendarMonthPicker = RangeCalendar.MonthPicker as Part<CalendarMonthPickerProps>;
/**
 * `RangeCalendar.YearPicker` (RAC CalendarYearPicker): jumps the RangeCalendar to a year, `visibleYears` around the
 * current one, rendered as an ABMEX Select unless `children` replaces it. It renders only inside a RangeCalendar.
 */
export const RangeCalendarYearPicker = RangeCalendar.YearPicker as Part<CalendarYearPickerProps>;
/**
 * `RangeCalendar.Grid` (RAC CalendarGrid): the month's table of days in a RangeCalendar. Given a function child it
 * renders the ABMEX GridHeader and GridBody itself; `offset` shows a later month. It renders only inside a RangeCalendar.
 */
export const RangeCalendarGrid = RangeCalendar.Grid as Part<CalendarGridProps>;
/**
 * `RangeCalendar.GridHeader` (RAC CalendarGridHeader): the row of weekday names in a RangeCalendar Grid; its child
 * function renders one HeaderCell per weekday. It renders only inside `RangeCalendar.Grid`.
 */
export const RangeCalendarGridHeader = RangeCalendar.GridHeader as Part<CalendarGridHeaderProps>;
/**
 * `RangeCalendar.HeaderCell` (RAC CalendarHeaderCell): one weekday name in a RangeCalendar GridHeader.
 * It renders only inside `RangeCalendar.GridHeader`.
 */
export const RangeCalendarHeaderCell = RangeCalendar.HeaderCell as Part<CalendarHeaderCellProps>;
/**
 * `RangeCalendar.GridBody` (RAC CalendarGridBody): the weeks of a RangeCalendar Grid; its child function renders
 * one Cell per date. It renders only inside `RangeCalendar.Grid`.
 */
export const RangeCalendarGridBody = RangeCalendar.GridBody as Part<CalendarGridBodyProps>;
/**
 * `RangeCalendar.Cell` (RAC CalendarCell): one date of a RangeCalendar, pressed to start or end the selected range. RAC sets its state attributes
 * (selected, disabled, unavailable, outside month). It renders only inside `RangeCalendar.GridBody` or a function-child Grid.
 */
export const RangeCalendarCell = RangeCalendar.Cell as Part<CalendarCellProps>;
