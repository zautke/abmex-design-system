// Docgen for TextField's parts (see ./docs.ts).
import {
  TextField,
  type TextFieldDescriptionProps,
  type TextFieldFieldErrorProps,
  type TextFieldInputProps,
  type TextFieldLabelProps,
  type TextFieldTextAreaProps,
} from '../../../components/TextField/TextField';
import type { Part } from './docs';

/** `TextField.Label` (the ABMEX Label, RAC Label): names the field. It renders only inside a TextField, which links it to the input. */
export const TextFieldLabel = TextField.Label as Part<TextFieldLabelProps, {
  /**
   * Classes added after the identity class `abmex-TextField-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TextField-Label'
   */
  className?: TextFieldLabelProps['className'];
}>;
/** `TextField.Input` (the ABMEX Input, RAC Input): the single-line text box; the TextField owns its value and validation. It renders only inside a TextField. Use it or `TextField.TextArea`. */
export const TextFieldInput = TextField.Input as Part<TextFieldInputProps, {
  /**
   * Classes added after the identity class `abmex-TextField-Input` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TextField-Input'
   */
  className?: TextFieldInputProps['className'];
}>;
/** `TextField.TextArea` (the ABMEX TextArea, RAC TextArea): the multi-line text box; the TextField owns its value and validation. It renders only inside a TextField. Use it or `TextField.Input`. */
export const TextFieldTextArea = TextField.TextArea as Part<TextFieldTextAreaProps, {
  /**
   * Classes added after the identity class `abmex-TextField-TextArea` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TextField-TextArea'
   */
  className?: TextFieldTextAreaProps['className'];
}>;
/** `TextField.Description` (the ABMEX Text in RAC's "description" slot, muted): help text the input is described by. It renders only inside a TextField. */
export const TextFieldDescription = TextField.Description as Part<TextFieldDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-TextField-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TextField-Description'
   */
  className?: TextFieldDescriptionProps['className'];
}>;
/** `TextField.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the TextField is invalid. It renders only inside a TextField. */
export const TextFieldFieldError = TextField.FieldError as Part<TextFieldFieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-TextField-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TextField-FieldError'
   */
  className?: TextFieldFieldErrorProps['className'];
}>;
