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
export const DatePickerLabel = DatePicker.Label as Part<DateFieldLabelProps>;
/** `DatePicker.Group` (an ABMEX Group on RAC Group): the field row that holds the Input and the Button. It renders only inside a DatePicker. */
export const DatePickerGroup = DatePicker.Group as Part<GroupProps>;
/**
 * `DatePicker.Input` (the ABMEX DateInput on RAC DateInput): the typed date, one DateInput.Segment per unit
 * from its child function. It renders only inside a DatePicker, which owns the value.
 */
export const DatePickerInput = DatePicker.Input as Part<DateInputProps>;
/** `DatePicker.Button` (an ABMEX Button, ghost and small by default): opens the calendar Popover. It renders only inside a DatePicker; give it an `aria-label`. */
export const DatePickerButton = DatePicker.Button as Part<ButtonProps>;
/** `DatePicker.Popover` (an ABMEX Popover on RAC Popover): the overlay that holds the Dialog, placed against the Group. It renders only inside a DatePicker, which opens it. */
export const DatePickerPopover = DatePicker.Popover as Part<PopoverProps>;
/** `DatePicker.Dialog` (an ABMEX Dialog on RAC Dialog): the dialog in the Popover that holds the Calendar. It renders only inside `DatePicker.Popover`. */
export const DatePickerDialog = DatePicker.Dialog as Part<DialogProps>;
/**
 * `DatePicker.Calendar` (the ABMEX Calendar): the month grid in the Dialog; RAC wires its value to the
 * DatePicker's, and compose it from Calendar's own parts. It renders only inside a DatePicker's Dialog.
 */
export const DatePickerCalendar = DatePicker.Calendar as Part<CalendarProps>;
/** `DatePicker.Description` (an ABMEX Text in RAC's `description` slot, muted): help text RAC links to the input. It renders only inside a DatePicker. */
export const DatePickerDescription = DatePicker.Description as Part<DateFieldDescriptionProps>;
/** `DatePicker.FieldError` (an ABMEX FieldError): the validation message, shown while the DatePicker is invalid. It renders only inside a DatePicker. */
export const DatePickerFieldError = DatePicker.FieldError as Part<DateFieldFieldErrorProps>;
