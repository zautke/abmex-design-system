// Docgen for RadioGroup's parts (see ./docs.ts).
import { RadioGroup, type RadioGroupDescriptionProps, type RadioGroupFieldErrorProps, type RadioGroupLabelProps, type RadioGroupRadioButtonProps, type RadioGroupRadioFieldProps, type RadioGroupRadioProps } from '../../../components/RadioGroup/RadioGroup';
import type { Part } from './docs';

/** `RadioGroup.Label` (the ABMEX Label): names the group (`aria-labelledby`). It renders inside a RadioGroup. */
export const RadioGroupLabel = RadioGroup.Label as Part<RadioGroupLabelProps>;
/**
 * `RadioGroup.Radio` (RAC Radio, with the ABMEX mark): one option of the group, keyed by
 * `value`. It renders only inside a RadioGroup, which owns the selected value.
 */
export const RadioGroupRadio = RadioGroup.Radio as Part<RadioGroupRadioProps>;
/**
 * `RadioGroup.Description` (the ABMEX Text in RAC's `description` slot, muted): help text the
 * group is described by (`aria-describedby`). It renders inside a RadioGroup.
 */
export const RadioGroupDescription = RadioGroup.Description as Part<RadioGroupDescriptionProps>;
/**
 * `RadioGroup.FieldError` (the ABMEX FieldError): the validation message, shown only while the
 * group is invalid. It renders inside a RadioGroup.
 */
export const RadioGroupFieldError = RadioGroup.FieldError as Part<RadioGroupFieldErrorProps>;
/**
 * `RadioGroup.RadioField` (RAC RadioField, also exported as `RadioField`): a `<div>` that owns one
 * radio's state, keyed by `value`. It holds one `RadioGroup.RadioButton` and, beside it, the ABMEX
 * Text in the `description` slot. It renders only inside a RadioGroup.
 */
export const RadioField = RadioGroup.RadioField as Part<RadioGroupRadioFieldProps>;
/**
 * `RadioGroup.RadioButton` (RAC RadioButton, also exported as `RadioButton`, with the ABMEX mark): the
 * clickable `<label>` holding the mark and the label text. It renders only inside a `RadioGroup.RadioField`.
 */
export const RadioButton = RadioGroup.RadioButton as Part<RadioGroupRadioButtonProps>;
