// Docgen for RadioGroup's parts (see ./docs.ts).
import { RadioGroup, type RadioGroupDescriptionProps, type RadioGroupFieldErrorProps, type RadioGroupLabelProps, type RadioGroupRadioProps } from '../../../components/RadioGroup/RadioGroup';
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
