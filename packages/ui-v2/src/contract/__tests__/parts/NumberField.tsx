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
export const NumberFieldLabel = NumberField.Label as Part<NumberFieldLabelProps, {
  /**
   * Classes added after the identity class `abmex-NumberField-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-NumberField-Label'
   */
  className?: NumberFieldLabelProps['className'];
}>;
/** `NumberField.Group` (the ABMEX Group, RAC Group): one bordered row holding the steppers and the input. It renders only inside a NumberField. */
export const NumberFieldGroup = NumberField.Group as Part<NumberFieldGroupProps, {
  /**
   * Classes added after the identity class `abmex-NumberField-Group` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-NumberField-Group'
   */
  className?: NumberFieldGroupProps['className'];
}>;
/** `NumberField.Decrement` (the ABMEX Button in RAC's "decrement" slot): steps the value down by `step`; disabled at `minValue`. It renders only inside a NumberField. */
export const NumberFieldDecrement = NumberField.Decrement as Part<NumberFieldStepperProps, {
  /**
   * Classes added after the identity class `abmex-NumberField-Decrement` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-NumberField-Decrement'
   */
  className?: NumberFieldStepperProps['className'];
}>;
/** `NumberField.Input` (the ABMEX Input, RAC Input): the number text box, formatted by locale and `formatOptions`; arrow keys step it. It renders only inside a NumberField. */
export const NumberFieldInput = NumberField.Input as Part<NumberFieldInputProps, {
  /**
   * Classes added after the identity class `abmex-NumberField-Input` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-NumberField-Input'
   */
  className?: NumberFieldInputProps['className'];
}>;
/** `NumberField.Increment` (the ABMEX Button in RAC's "increment" slot): steps the value up by `step`; disabled at `maxValue`. It renders only inside a NumberField. */
export const NumberFieldIncrement = NumberField.Increment as Part<NumberFieldStepperProps, {
  /**
   * Classes added after the identity class `abmex-NumberField-Increment` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-NumberField-Increment'
   */
  className?: NumberFieldStepperProps['className'];
}>;
/** `NumberField.Description` (the ABMEX Text in RAC's "description" slot): help text the input is described by. It renders only inside a NumberField. */
export const NumberFieldDescription = NumberField.Description as Part<NumberFieldDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-NumberField-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-NumberField-Description'
   */
  className?: NumberFieldDescriptionProps['className'];
}>;
/** `NumberField.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the NumberField is invalid. It renders only inside a NumberField. */
export const NumberFieldFieldError = NumberField.FieldError as Part<NumberFieldFieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-NumberField-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-NumberField-FieldError'
   */
  className?: NumberFieldFieldErrorProps['className'];
}>;
