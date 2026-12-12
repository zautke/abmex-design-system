// Docgen for DatePicker's parts (see ./docs.ts).
import type { ButtonProps } from '../../../components/Button/Button';
import type { CalendarProps } from '../../../components/Calendar/Calendar';
import type { DateFieldDescriptionProps, DateFieldFieldErrorProps, DateFieldLabelProps } from '../../../components/DateField/DateField';
import type { DateInputProps } from '../../../components/DateInput/DateInput';
import { DatePicker } from '../../../components/DatePicker/DatePicker';
import type { DialogProps } from '../../../components/Dialog/Dialog';
import type { GroupProps } from '../../../components/Group/Group';
import type { PopoverProps } from '../../../components/Popover/Popover';
import type { Part } from './docs';

/** `DatePicker.Label` (an ABMEX Label): names the DatePicker; RAC wires it to the input and calendar. It renders only inside a DatePicker. */
export const DatePickerLabel = DatePicker.Label as Part<DateFieldLabelProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Label'
   */
  className?: DateFieldLabelProps['className'];
}>;
/** `DatePicker.Group` (an ABMEX Group on RAC Group): the field row that holds the Input and the Button. It renders only inside a DatePicker. */
export const DatePickerGroup = DatePicker.Group as Part<GroupProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Group` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Group'
   */
  className?: GroupProps['className'];
}>;
/**
 * `DatePicker.Input` (the ABMEX DateInput on RAC DateInput): the typed date, one DateInput.Segment per unit
 * from its child function. It renders only inside a DatePicker, which owns the value.
 */
export const DatePickerInput = DatePicker.Input as Part<DateInputProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Input` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Input'
   */
  className?: DateInputProps['className'];
}>;
/** `DatePicker.Button` (an ABMEX Button, ghost and small by default): opens the calendar Popover. It renders only inside a DatePicker; give it an `aria-label`. */
export const DatePickerButton = DatePicker.Button as Part<ButtonProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Button` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Button'
   */
  className?: ButtonProps['className'];
}>;
/** `DatePicker.Popover` (an ABMEX Popover on RAC Popover): the overlay that holds the Dialog, placed against the Group. It renders only inside a DatePicker, which opens it. */
export const DatePickerPopover = DatePicker.Popover as Part<PopoverProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Popover` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Popover'
   */
  className?: PopoverProps['className'];
}>;
/** `DatePicker.Dialog` (an ABMEX Dialog on RAC Dialog): the dialog in the Popover that holds the Calendar. It renders only inside `DatePicker.Popover`. */
export const DatePickerDialog = DatePicker.Dialog as Part<DialogProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Dialog` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Dialog'
   */
  className?: DialogProps['className'];
}>;
/**
 * `DatePicker.Calendar` (the ABMEX Calendar): the month grid in the Dialog; RAC wires its value to the
 * DatePicker's, and compose it from Calendar's own parts. It renders only inside a DatePicker's Dialog.
 */
export const DatePickerCalendar = DatePicker.Calendar as Part<CalendarProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Calendar` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Calendar'
   */
  className?: CalendarProps['className'];
}>;
/** `DatePicker.Description` (an ABMEX Text in RAC's `description` slot, muted): help text RAC links to the input. It renders only inside a DatePicker. */
export const DatePickerDescription = DatePicker.Description as Part<DateFieldDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-Description'
   */
  className?: DateFieldDescriptionProps['className'];
}>;
/** `DatePicker.FieldError` (an ABMEX FieldError): the validation message, shown while the DatePicker is invalid. It renders only inside a DatePicker. */
export const DatePickerFieldError = DatePicker.FieldError as Part<DateFieldFieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-DatePicker-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DatePicker-FieldError'
   */
  className?: DateFieldFieldErrorProps['className'];
}>;
