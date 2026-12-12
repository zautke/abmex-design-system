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
export const RangeCalendarPrevious = RangeCalendar.Previous as Part<CalendarStepProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-Previous` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-Previous'
   */
  className?: CalendarStepProps['className'];
}>;
/**
 * `RangeCalendar.Heading` (RAC CalendarHeading): the visible month and year of a RangeCalendar, which RAC
 * keeps current and announces. It renders only inside a RangeCalendar.
 */
export const RangeCalendarHeading = RangeCalendar.Heading as Part<CalendarHeadingProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-Heading` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-Heading'
   */
  className?: CalendarHeadingProps['className'];
}>;
/**
 * `RangeCalendar.Next` (an ABMEX Button in RAC's `next` slot, ghost and small by default):
 * moves the RangeCalendar forward one visible month. It renders only inside a RangeCalendar; give it an `aria-label`.
 */
export const RangeCalendarNext = RangeCalendar.Next as Part<CalendarStepProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-Next` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-Next'
   */
  className?: CalendarStepProps['className'];
}>;
/**
 * `RangeCalendar.MonthPicker` (RAC CalendarMonthPicker): jumps the RangeCalendar to a month. RAC computes the
 * months and ABMEX renders them as an ABMEX Select unless `children` replaces it. It renders only inside a RangeCalendar.
 * It takes no `className`: the default Select carries the identity class `abmex-RangeCalendar-MonthPicker`.
 */
export const RangeCalendarMonthPicker = RangeCalendar.MonthPicker as Part<CalendarMonthPickerProps>;
/**
 * `RangeCalendar.YearPicker` (RAC CalendarYearPicker): jumps the RangeCalendar to a year, `visibleYears` around the
 * current one, rendered as an ABMEX Select unless `children` replaces it. It renders only inside a RangeCalendar.
 * It takes no `className`: the default Select carries the identity class `abmex-RangeCalendar-YearPicker`.
 */
export const RangeCalendarYearPicker = RangeCalendar.YearPicker as Part<CalendarYearPickerProps>;
/**
 * `RangeCalendar.Grid` (RAC CalendarGrid): the month's table of days in a RangeCalendar. Given a function child it
 * renders the ABMEX GridHeader and GridBody itself; `offset` shows a later month. It renders only inside a RangeCalendar.
 */
export const RangeCalendarGrid = RangeCalendar.Grid as Part<CalendarGridProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-Grid` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-Grid'
   */
  className?: CalendarGridProps['className'];
}>;
/**
 * `RangeCalendar.GridHeader` (RAC CalendarGridHeader): the row of weekday names in a RangeCalendar Grid; its child
 * function renders one HeaderCell per weekday. It renders only inside `RangeCalendar.Grid`.
 */
export const RangeCalendarGridHeader = RangeCalendar.GridHeader as Part<CalendarGridHeaderProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-GridHeader` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-GridHeader'
   */
  className?: CalendarGridHeaderProps['className'];
}>;
/**
 * `RangeCalendar.HeaderCell` (RAC CalendarHeaderCell): one weekday name in a RangeCalendar GridHeader.
 * It renders only inside `RangeCalendar.GridHeader`.
 */
export const RangeCalendarHeaderCell = RangeCalendar.HeaderCell as Part<CalendarHeaderCellProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-HeaderCell` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-HeaderCell'
   */
  className?: CalendarHeaderCellProps['className'];
}>;
/**
 * `RangeCalendar.GridBody` (RAC CalendarGridBody): the weeks of a RangeCalendar Grid; its child function renders
 * one Cell per date. It renders only inside `RangeCalendar.Grid`.
 */
export const RangeCalendarGridBody = RangeCalendar.GridBody as Part<CalendarGridBodyProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-GridBody` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-GridBody'
   */
  className?: CalendarGridBodyProps['className'];
}>;
/**
 * `RangeCalendar.Cell` (RAC CalendarCell): one date of a RangeCalendar, pressed to start or end the selected range. RAC sets its state attributes
 * (selected, disabled, unavailable, outside month). It renders only inside `RangeCalendar.GridBody` or a function-child Grid.
 */
export const RangeCalendarCell = RangeCalendar.Cell as Part<CalendarCellProps, {
  /**
   * Classes added after the identity class `abmex-RangeCalendar-Cell` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-RangeCalendar-Cell'
   */
  className?: CalendarCellProps['className'];
}>;
