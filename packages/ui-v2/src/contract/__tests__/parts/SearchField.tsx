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
export const SearchFieldLabel = SearchField.Label as Part<SearchFieldLabelProps>;
/** `SearchField.Input` (the ABMEX Input, RAC Input): the search box; Enter submits, Escape clears. It renders only inside a SearchField. */
export const SearchFieldInput = SearchField.Input as Part<SearchFieldInputProps>;
/** `SearchField.Button` (the ABMEX Button, ghost and small; RAC Button): clears the search; hidden while the field is empty. It renders only inside a SearchField. */
export const SearchFieldButton = SearchField.Button as Part<SearchFieldButtonProps>;
/** `SearchField.Description` (the ABMEX Text in RAC's "description" slot): help text the input is described by. It renders only inside a SearchField. */
export const SearchFieldDescription = SearchField.Description as Part<SearchFieldDescriptionProps>;
/** `SearchField.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the SearchField is invalid. It renders only inside a SearchField. */
export const SearchFieldFieldError = SearchField.FieldError as Part<SearchFieldFieldErrorProps>;
