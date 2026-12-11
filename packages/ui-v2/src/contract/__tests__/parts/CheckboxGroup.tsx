// Docgen for CheckboxGroup's parts (see ./docs.ts).
import { CheckboxGroup, type CheckboxGroupDescriptionProps, type CheckboxGroupFieldErrorProps, type CheckboxGroupLabelProps } from '../../../components/CheckboxGroup/CheckboxGroup';
import type { Part } from './docs';

/** `CheckboxGroup.Label` (the ABMEX Label): names the group (`aria-labelledby`). It renders inside a CheckboxGroup. */
export const CheckboxGroupLabel = CheckboxGroup.Label as Part<CheckboxGroupLabelProps>;
/**
 * `CheckboxGroup.Description` (the ABMEX Text in RAC's `description` slot, muted): help text
 * the group is described by (`aria-describedby`). It renders inside a CheckboxGroup.
 */
export const CheckboxGroupDescription = CheckboxGroup.Description as Part<CheckboxGroupDescriptionProps>;
/**
 * `CheckboxGroup.FieldError` (the ABMEX FieldError): the validation message, shown only while
 * the group is invalid. It renders inside a CheckboxGroup.
 */
export const CheckboxGroupFieldError = CheckboxGroup.FieldError as Part<CheckboxGroupFieldErrorProps>;
