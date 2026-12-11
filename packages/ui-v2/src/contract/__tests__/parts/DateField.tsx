// Docgen for DateField's parts (see ./docs.ts).
import { DateField, type DateFieldDescriptionProps, type DateFieldFieldErrorProps, type DateFieldInputProps, type DateFieldLabelProps } from '../../../components/DateField/DateField';
import type { Part } from './docs';

/** `DateField.Label` (an ABMEX Label): names the DateField; RAC wires it to the input. It renders only inside a DateField. */
export const DateFieldLabel = DateField.Label as Part<DateFieldLabelProps>;
/**
 * `DateField.Input` (the ABMEX DateInput on RAC DateInput): the editable date, one DateInput.Segment
 * per unit from its child function. It renders only inside a DateField, which owns the value and locale.
 */
export const DateFieldInput = DateField.Input as Part<DateFieldInputProps>;
/** `DateField.Description` (an ABMEX Text in RAC's `description` slot, muted): help text RAC links to the input. It renders only inside a DateField. */
export const DateFieldDescription = DateField.Description as Part<DateFieldDescriptionProps>;
/** `DateField.FieldError` (an ABMEX FieldError): the validation message, shown while the DateField is invalid. It renders only inside a DateField. */
export const DateFieldFieldError = DateField.FieldError as Part<DateFieldFieldErrorProps>;
