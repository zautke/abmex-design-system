// Docgen for FormSection's parts (see ./docs.ts).
import { FormSection, type FormSectionTitleProps, type FormSectionDescriptionProps, type FormSectionContentProps, type FormSectionActionsProps } from '../../../components/FormSection/FormSection';
import type { Part } from './docs';

/** `FormSection.Title` (ABMEX, no RAC counterpart): the section's name, rendered as the fieldset's `<legend>` so it names the group. It renders only inside a FormSection. */
export const FormSectionTitle = FormSection.Title as Part<FormSectionTitleProps, {
  /**
   * Classes added after the identity class `abmex-FormSection-Title` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-FormSection-Title'
   */
  className?: FormSectionTitleProps['className'];
}>;
/** `FormSection.Description` (ABMEX, no RAC counterpart): the ABMEX Text (as `<p>`) under the title; the fieldset's `aria-describedby` points at it. It renders only inside a FormSection. */
export const FormSectionDescription = FormSection.Description as Part<FormSectionDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-FormSection-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-FormSection-Description'
   */
  className?: FormSectionDescriptionProps['className'];
}>;
/** `FormSection.Content` (ABMEX, no RAC counterpart): the fields of the section. It renders only inside a FormSection. */
export const FormSectionContent = FormSection.Content as Part<FormSectionContentProps, {
  /**
   * Classes added after the identity class `abmex-FormSection-Content` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-FormSection-Content'
   */
  className?: FormSectionContentProps['className'];
}>;
/** `FormSection.Actions` (ABMEX, no RAC counterpart): buttons that act on the section, at its end. It renders only inside a FormSection. */
export const FormSectionActions = FormSection.Actions as Part<FormSectionActionsProps, {
  /**
   * Classes added after the identity class `abmex-FormSection-Actions` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-FormSection-Actions'
   */
  className?: FormSectionActionsProps['className'];
}>;
