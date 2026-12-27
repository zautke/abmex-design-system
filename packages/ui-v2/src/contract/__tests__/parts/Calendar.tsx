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
export const CalendarPrevious = Calendar.Previous as Part<CalendarStepProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-Previous` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-Previous'
   */
  className?: CalendarStepProps['className'];
}>;
/**
 * `Calendar.Heading` (RAC CalendarHeading): the visible month and year of a Calendar, which RAC
 * keeps current and announces. It renders only inside a Calendar.
 */
export const CalendarHeading = Calendar.Heading as Part<CalendarHeadingProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-Heading` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-Heading'
   */
  className?: CalendarHeadingProps['className'];
}>;
/**
 * `Calendar.Next` (an ABMEX Button in RAC's `next` slot, ghost and small by default):
 * moves the Calendar forward one visible month. It renders only inside a Calendar; give it an `aria-label`.
 */
export const CalendarNext = Calendar.Next as Part<CalendarStepProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-Next` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-Next'
   */
  className?: CalendarStepProps['className'];
}>;
/**
 * `Calendar.MonthPicker` (RAC CalendarMonthPicker): jumps the Calendar to a month. RAC computes the
 * months and ABMEX renders them as an ABMEX Select unless `children` replaces it. It renders only inside a Calendar.
 * It takes no `className`: the default Select carries the identity class `abmex-Calendar-MonthPicker`.
 */
export const CalendarMonthPicker = Calendar.MonthPicker as Part<CalendarMonthPickerProps>;
/**
 * `Calendar.YearPicker` (RAC CalendarYearPicker): jumps the Calendar to a year, `visibleYears` around the
 * current one, rendered as an ABMEX Select unless `children` replaces it. It renders only inside a Calendar.
 * It takes no `className`: the default Select carries the identity class `abmex-Calendar-YearPicker`.
 */
export const CalendarYearPicker = Calendar.YearPicker as Part<CalendarYearPickerProps>;
/**
 * `Calendar.Grid` (RAC CalendarGrid): the month's table of days in a Calendar. Given a function child it
 * renders the ABMEX GridHeader and GridBody itself; `offset` shows a later month. It renders only inside a Calendar.
 */
export const CalendarGrid = Calendar.Grid as Part<CalendarGridProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-Grid` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-Grid'
   */
  className?: CalendarGridProps['className'];
}>;
/**
 * `Calendar.GridHeader` (RAC CalendarGridHeader): the row of weekday names in a Calendar Grid; its child
 * function renders one HeaderCell per weekday. It renders only inside `Calendar.Grid`.
 */
export const CalendarGridHeader = Calendar.GridHeader as Part<CalendarGridHeaderProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-GridHeader` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-GridHeader'
   */
  className?: CalendarGridHeaderProps['className'];
}>;
/**
 * `Calendar.HeaderCell` (RAC CalendarHeaderCell): one weekday name in a Calendar GridHeader.
 * It renders only inside `Calendar.GridHeader`.
 */
export const CalendarHeaderCell = Calendar.HeaderCell as Part<CalendarHeaderCellProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-HeaderCell` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-HeaderCell'
   */
  className?: CalendarHeaderCellProps['className'];
}>;
/**
 * `Calendar.GridBody` (RAC CalendarGridBody): the weeks of a Calendar Grid; its child function renders
 * one Cell per date. It renders only inside `Calendar.Grid`.
 */
export const CalendarGridBody = Calendar.GridBody as Part<CalendarGridBodyProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-GridBody` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-GridBody'
   */
  className?: CalendarGridBodyProps['className'];
}>;
/**
 * `Calendar.Cell` (RAC CalendarCell): one date of a Calendar, pressed to select it. RAC sets its state attributes
 * (selected, disabled, unavailable, outside month). It renders only inside `Calendar.GridBody` or a function-child Grid.
 */
export const CalendarCell = Calendar.Cell as Part<CalendarCellProps, {
  /**
   * Classes added after the identity class `abmex-Calendar-Cell` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Calendar-Cell'
   */
  className?: CalendarCellProps['className'];
}>;
