// Docgen for ColorField's parts (see ./docs.ts).
import { ColorField, type ColorFieldDescriptionProps } from '../../../components/ColorField/ColorField';
import type { FieldErrorProps } from '../../../components/FieldError/FieldError';
import type { InputProps } from '../../../components/Input/Input';
import type { LabelProps } from '../../../components/Label/Label';
import type { Part } from './docs';

/** `ColorField.Label` (the ABMEX Label, RAC Label): names the field. It renders only inside a ColorField. */
export const ColorFieldLabel = ColorField.Label as Part<LabelProps, {
  /**
   * Classes added after the identity class `abmex-ColorField-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorField-Label'
   */
  className?: LabelProps['className'];
}>;
/** `ColorField.Input` (the ABMEX Input, RAC Input): the text box that takes a hex colour (or one channel); the ColorField parses and validates it. It renders only inside a ColorField. */
export const ColorFieldInput = ColorField.Input as Part<InputProps, {
  /**
   * Classes added after the identity class `abmex-ColorField-Input` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorField-Input'
   */
  className?: InputProps['className'];
}>;
/** `ColorField.Description` (the ABMEX Text in RAC's "description" slot): help text the input is described by. It renders only inside a ColorField. */
export const ColorFieldDescription = ColorField.Description as Part<ColorFieldDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-ColorField-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorField-Description'
   */
  className?: ColorFieldDescriptionProps['className'];
}>;
/** `ColorField.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the ColorField is invalid. It renders only inside a ColorField. */
export const ColorFieldFieldError = ColorField.FieldError as Part<FieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-ColorField-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorField-FieldError'
   */
  className?: FieldErrorProps['className'];
}>;
