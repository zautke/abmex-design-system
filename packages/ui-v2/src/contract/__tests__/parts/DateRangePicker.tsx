// Docgen for DateRangePicker's parts (see ./docs.ts).
import type { ButtonProps } from '../../../components/Button/Button';
import type { DateFieldDescriptionProps, DateFieldFieldErrorProps, DateFieldLabelProps } from '../../../components/DateField/DateField';
import { DateRangePicker, type DateRangePickerInputProps } from '../../../components/DateRangePicker/DateRangePicker';
import type { DialogProps } from '../../../components/Dialog/Dialog';
import type { GroupProps } from '../../../components/Group/Group';
import type { PopoverProps } from '../../../components/Popover/Popover';
import type { RangeCalendarProps } from '../../../components/RangeCalendar/RangeCalendar';
import type { Part } from './docs';

/** `DateRangePicker.Label` (an ABMEX Label): names the DateRangePicker; RAC wires it to both inputs and the calendar. It renders only inside a DateRangePicker. */
export const DateRangePickerLabel = DateRangePicker.Label as Part<DateFieldLabelProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-Label'
   */
  className?: DateFieldLabelProps['className'];
}>;
/** `DateRangePicker.Group` (an ABMEX Group on RAC Group): the field row that holds Start, End and the Button. It renders only inside a DateRangePicker. */
export const DateRangePickerGroup = DateRangePicker.Group as Part<GroupProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-Group` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-Group'
   */
  className?: GroupProps['className'];
}>;
/**
 * `DateRangePicker.Start` (the ABMEX DateInput in RAC's `start` slot): the typed first date of the range,
 * one DateInput.Segment per unit from its child function. It renders only inside a DateRangePicker.
 */
export const DateRangePickerStart = DateRangePicker.Start as Part<DateRangePickerInputProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-Start` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-Start'
   */
  className?: DateRangePickerInputProps['className'];
}>;
/**
 * `DateRangePicker.End` (the ABMEX DateInput in RAC's `end` slot): the typed last date of the range,
 * one DateInput.Segment per unit from its child function. It renders only inside a DateRangePicker.
 */
export const DateRangePickerEnd = DateRangePicker.End as Part<DateRangePickerInputProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-End` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-End'
   */
  className?: DateRangePickerInputProps['className'];
}>;
/** `DateRangePicker.Button` (an ABMEX Button, ghost and small by default): opens the calendar Popover. It renders only inside a DateRangePicker; give it an `aria-label`. */
export const DateRangePickerButton = DateRangePicker.Button as Part<ButtonProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-Button` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-Button'
   */
  className?: ButtonProps['className'];
}>;
/** `DateRangePicker.Popover` (an ABMEX Popover on RAC Popover): the overlay that holds the Dialog, placed against the Group. It renders only inside a DateRangePicker, which opens it. */
export const DateRangePickerPopover = DateRangePicker.Popover as Part<PopoverProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-Popover` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-Popover'
   */
  className?: PopoverProps['className'];
}>;
/** `DateRangePicker.Dialog` (an ABMEX Dialog on RAC Dialog): the dialog in the Popover that holds the RangeCalendar. It renders only inside `DateRangePicker.Popover`. */
export const DateRangePickerDialog = DateRangePicker.Dialog as Part<DialogProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-Dialog` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-Dialog'
   */
  className?: DialogProps['className'];
}>;
/**
 * `DateRangePicker.RangeCalendar` (the ABMEX RangeCalendar): the month grid in the Dialog; RAC wires its
 * range to the DateRangePicker's, and compose it from RangeCalendar's own parts. It renders only inside a DateRangePicker's Dialog.
 */
export const DateRangePickerRangeCalendar = DateRangePicker.RangeCalendar as Part<RangeCalendarProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-RangeCalendar` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-RangeCalendar'
   */
  className?: RangeCalendarProps['className'];
}>;
/** `DateRangePicker.Description` (an ABMEX Text in RAC's `description` slot, muted): help text RAC links to the inputs. It renders only inside a DateRangePicker. */
export const DateRangePickerDescription = DateRangePicker.Description as Part<DateFieldDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-Description'
   */
  className?: DateFieldDescriptionProps['className'];
}>;
/** `DateRangePicker.FieldError` (an ABMEX FieldError): the validation message, shown while the DateRangePicker is invalid. It renders only inside a DateRangePicker. */
export const DateRangePickerFieldError = DateRangePicker.FieldError as Part<DateFieldFieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-DateRangePicker-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateRangePicker-FieldError'
   */
  className?: DateFieldFieldErrorProps['className'];
}>;
