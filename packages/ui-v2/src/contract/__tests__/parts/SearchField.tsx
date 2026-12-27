// Docgen for SearchField's parts (see ./docs.ts).
import {
  SearchField,
  type SearchFieldButtonProps,
  type SearchFieldDescriptionProps,
  type SearchFieldFieldErrorProps,
  type SearchFieldInputProps,
  type SearchFieldLabelProps,
} from '../../../components/SearchField/SearchField';
import type { Part } from './docs';

/** `SearchField.Label` (the ABMEX Label, RAC Label): names the search input. It renders only inside a SearchField. */
export const SearchFieldLabel = SearchField.Label as Part<SearchFieldLabelProps, {
  /**
   * Classes added after the identity class `abmex-SearchField-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchField-Label'
   */
  className?: SearchFieldLabelProps['className'];
}>;
/** `SearchField.Input` (the ABMEX Input, RAC Input): the search box; Enter submits, Escape clears. It renders only inside a SearchField. */
export const SearchFieldInput = SearchField.Input as Part<SearchFieldInputProps, {
  /**
   * Classes added after the identity class `abmex-SearchField-Input` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchField-Input'
   */
  className?: SearchFieldInputProps['className'];
}>;
/** `SearchField.Button` (the ABMEX Button, ghost and small; RAC Button): clears the search; hidden while the field is empty. It renders only inside a SearchField. */
export const SearchFieldButton = SearchField.Button as Part<SearchFieldButtonProps, {
  /**
   * Classes added after the identity class `abmex-SearchField-Button` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchField-Button'
   */
  className?: SearchFieldButtonProps['className'];
}>;
/** `SearchField.Description` (the ABMEX Text in RAC's "description" slot): help text the input is described by. It renders only inside a SearchField. */
export const SearchFieldDescription = SearchField.Description as Part<SearchFieldDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-SearchField-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchField-Description'
   */
  className?: SearchFieldDescriptionProps['className'];
}>;
/** `SearchField.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the SearchField is invalid. It renders only inside a SearchField. */
export const SearchFieldFieldError = SearchField.FieldError as Part<SearchFieldFieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-SearchField-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchField-FieldError'
   */
  className?: SearchFieldFieldErrorProps['className'];
}>;
