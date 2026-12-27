// Docgen for SearchComboBox's parts (see ./docs.ts).
import {
  SearchComboBox,
  type SearchComboBoxFieldProps,
  type SearchComboBoxListProps,
  type SearchComboBoxStatusProps,
} from '../../../components/SearchComboBox/SearchComboBox';
import type { Part } from './docs';

/** `SearchComboBox.Field` (the ABMEX SearchField, RAC SearchField): the search box, with `SearchField.Input` and the other SearchField parts inside. Enter submits through `onSubmit` only while no item is highlighted. It renders only inside a SearchComboBox. */
export const SearchComboBoxField = SearchComboBox.Field as Part<SearchComboBoxFieldProps, {
  /**
   * Classes added after the identity class `abmex-SearchComboBox-Field` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchComboBox-Field'
   */
  className?: SearchComboBoxFieldProps['className'];
}>;
/** `SearchComboBox.Status` (the ABMEX Text as a polite live region): the result summary, announced when it changes. It renders only inside a SearchComboBox. */
export const SearchComboBoxStatus = SearchComboBox.Status as Part<SearchComboBoxStatusProps, {
  /**
   * Classes added after the identity class `abmex-SearchComboBox-Status` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchComboBox-Status'
   */
  className?: SearchComboBoxStatusProps['className'];
}>;
/** `SearchComboBox.List` (the ABMEX ListBox, RAC ListBox): the results, inline and scrolling in place, as `ListBox.Item`s; busy while the root is `loading`. Arrows in the field move its highlight; Enter or a press runs `onAction`. It renders only inside a SearchComboBox. */
export const SearchComboBoxList = SearchComboBox.List as Part<SearchComboBoxListProps, {
  /**
   * Classes added after the identity class `abmex-SearchComboBox-List` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchComboBox-List'
   */
  className?: SearchComboBoxListProps['className'];
}>;
