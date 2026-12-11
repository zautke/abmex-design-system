// Docgen for TimeField's parts (see ./docs.ts).
import type { DateFieldDescriptionProps, DateFieldFieldErrorProps, DateFieldLabelProps } from '../../../components/DateField/DateField';
import type { DateInputProps } from '../../../components/DateInput/DateInput';
import { TimeField } from '../../../components/TimeField/TimeField';
import type { Part } from './docs';

/** `TimeField.Label` (an ABMEX Label): names the TimeField; RAC wires it to the input. It renders only inside a TimeField. */
export const TimeFieldLabel = TimeField.Label as Part<DateFieldLabelProps>;
/**
 * `TimeField.Input` (the ABMEX DateInput on RAC DateInput): the editable time, one DateInput.Segment
 * per unit from its child function. It renders only inside a TimeField, which owns the value and hour cycle.
 */
export const TimeFieldInput = TimeField.Input as Part<DateInputProps>;
/** `TimeField.Description` (an ABMEX Text in RAC's `description` slot, muted): help text RAC links to the input. It renders only inside a TimeField. */
export const TimeFieldDescription = TimeField.Description as Part<DateFieldDescriptionProps>;
/** `TimeField.FieldError` (an ABMEX FieldError): the validation message, shown while the TimeField is invalid. It renders only inside a TimeField. */
export const TimeFieldFieldError = TimeField.FieldError as Part<DateFieldFieldErrorProps>;
