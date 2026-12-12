// Docgen for Checkbox's parts (see ./docs.ts).
import { Checkbox, type CheckboxButtonProps, type CheckboxFieldProps } from '../../../components/Checkbox/Checkbox';
import type { Part } from './docs';

/**
 * `Checkbox.Field` (RAC CheckboxField, also exported as `CheckboxField`): a `<div>` that owns the
 * checkbox's state and validation. It holds one `Checkbox.Button` and, beside it, the ABMEX Text in
 * the `description` slot and the ABMEX FieldError, which it wires to the input.
 */
export const CheckboxField = Checkbox.Field as Part<CheckboxFieldProps>;
/**
 * `Checkbox.Button` (RAC CheckboxButton, also exported as `CheckboxButton`, with the ABMEX box): the
 * clickable `<label>` holding the box and the label text. It renders only inside a `Checkbox.Field`,
 * which owns its state.
 */
export const CheckboxButton = Checkbox.Button as Part<CheckboxButtonProps>;
