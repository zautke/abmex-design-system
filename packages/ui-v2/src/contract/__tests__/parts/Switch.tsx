// Docgen for Switch's parts (see ./docs.ts).
import { Switch, type SwitchButtonProps, type SwitchFieldProps } from '../../../components/Switch/Switch';
import type { Part } from './docs';

/**
 * `Switch.Field` (RAC SwitchField, also exported as `SwitchField`): a `<div>` that owns the switch's
 * state and validation. It holds one `Switch.Button` and, beside it, the ABMEX Text in the
 * `description` slot and the ABMEX FieldError, which it wires to the input.
 */
export const SwitchField = Switch.Field as Part<SwitchFieldProps, {
  /**
   * Classes added after the identity class `abmex-Switch-Field` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Switch-Field'
   */
  className?: SwitchFieldProps['className'];
}>;
/**
 * `Switch.Button` (RAC SwitchButton, also exported as `SwitchButton`, with the ABMEX track and thumb):
 * the clickable `<label>` holding the track and the label text. It renders only inside a
 * `Switch.Field`, which owns its state.
 */
export const SwitchButton = Switch.Button as Part<SwitchButtonProps, {
  /**
   * Classes added after the identity class `abmex-Switch-Button` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Switch-Button'
   */
  className?: SwitchButtonProps['className'];
}>;
