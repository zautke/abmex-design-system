// Docgen for NumberField's parts (see ./docs.ts).
import {
  NumberField,
  type NumberFieldDescriptionProps,
  type NumberFieldFieldErrorProps,
  type NumberFieldGroupProps,
  type NumberFieldInputProps,
  type NumberFieldLabelProps,
  type NumberFieldStepperProps,
} from '../../../components/NumberField/NumberField';
import type { Part } from './docs';

/** `NumberField.Label` (the ABMEX Label, RAC Label): names the field. It renders only inside a NumberField. */
export const NumberFieldLabel = NumberField.Label as Part<NumberFieldLabelProps>;
/** `NumberField.Group` (the ABMEX Group, RAC Group): one bordered row holding the steppers and the input. It renders only inside a NumberField. */
export const NumberFieldGroup = NumberField.Group as Part<NumberFieldGroupProps>;
/** `NumberField.Decrement` (the ABMEX Button in RAC's "decrement" slot): steps the value down by `step`; disabled at `minValue`. It renders only inside a NumberField. */
export const NumberFieldDecrement = NumberField.Decrement as Part<NumberFieldStepperProps>;
/** `NumberField.Input` (the ABMEX Input, RAC Input): the number text box, formatted by locale and `formatOptions`; arrow keys step it. It renders only inside a NumberField. */
export const NumberFieldInput = NumberField.Input as Part<NumberFieldInputProps>;
/** `NumberField.Increment` (the ABMEX Button in RAC's "increment" slot): steps the value up by `step`; disabled at `maxValue`. It renders only inside a NumberField. */
export const NumberFieldIncrement = NumberField.Increment as Part<NumberFieldStepperProps>;
/** `NumberField.Description` (the ABMEX Text in RAC's "description" slot): help text the input is described by. It renders only inside a NumberField. */
export const NumberFieldDescription = NumberField.Description as Part<NumberFieldDescriptionProps>;
/** `NumberField.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the NumberField is invalid. It renders only inside a NumberField. */
export const NumberFieldFieldError = NumberField.FieldError as Part<NumberFieldFieldErrorProps>;
