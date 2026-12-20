// Docgen for ComboBox's parts (see ./docs.ts).
import {
  ComboBox,
  type ComboBoxButtonProps,
  type ComboBoxDescriptionProps,
  type ComboBoxFieldErrorProps,
  type ComboBoxInputProps,
  type ComboBoxLabelProps,
  type ComboBoxListBoxProps,
  type ComboBoxPopoverProps,
  type ComboBoxValueProps,
} from '../../../components/ComboBox/ComboBox';
import type { Part } from './docs';

/** `ComboBox.Label` (the ABMEX Label, RAC Label): names the ComboBox's input. It renders only inside a ComboBox, which links it to the input. */
export const ComboBoxLabel = ComboBox.Label as Part<ComboBoxLabelProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-Label'
   */
  className?: ComboBoxLabelProps['className'];
}>;
/** `ComboBox.Input` (the ABMEX Input, RAC Input): the text box that filters the options and opens the list as the user types. It renders only inside a ComboBox. */
export const ComboBoxInput = ComboBox.Input as Part<ComboBoxInputProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-Input` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-Input'
   */
  className?: ComboBoxInputProps['className'];
}>;
/** `ComboBox.Button` (the ABMEX Button, ghost and small; RAC Button): opens the ComboBox's list without typing. It renders only inside a ComboBox; give it an `aria-label` when it shows only an icon. */
export const ComboBoxButton = ComboBox.Button as Part<ComboBoxButtonProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-Button` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-Button'
   */
  className?: ComboBoxButtonProps['className'];
}>;
/** `ComboBox.Value` (RAC ComboBoxValue): shows the selected option outside the input, or the placeholder. It renders only inside a ComboBox. */
export const ComboBoxValue = ComboBox.Value as Part<ComboBoxValueProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-Value` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-Value'
   */
  className?: ComboBoxValueProps['className'];
}>;
/** `ComboBox.Popover` (the ABMEX Popover, RAC Popover): the overlay that holds the ComboBox's list, at least as wide as the input. It renders only inside a ComboBox, which opens and places it. */
export const ComboBoxPopover = ComboBox.Popover as Part<ComboBoxPopoverProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-Popover` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-Popover'
   */
  className?: ComboBoxPopoverProps['className'];
}>;
/** `ComboBox.ListBox` (the ABMEX ListBox, RAC ListBox): the filtered options, as `ListBox.Item`s. It renders only inside the ComboBox's Popover; the ComboBox owns its items, filtering and selection. */
export const ComboBoxListBox = ComboBox.ListBox as Part<ComboBoxListBoxProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-ListBox` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-ListBox'
   */
  className?: ComboBoxListBoxProps['className'];
}>;
/** `ComboBox.Description` (the ABMEX Text in RAC's "description" slot): help text the ComboBox's input is described by. It renders only inside a ComboBox. */
export const ComboBoxDescription = ComboBox.Description as Part<ComboBoxDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-Description'
   */
  className?: ComboBoxDescriptionProps['className'];
}>;
/** `ComboBox.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the ComboBox is invalid. It renders only inside a ComboBox. */
export const ComboBoxFieldError = ComboBox.FieldError as Part<ComboBoxFieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-ComboBox-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ComboBox-FieldError'
   */
  className?: ComboBoxFieldErrorProps['className'];
}>;
