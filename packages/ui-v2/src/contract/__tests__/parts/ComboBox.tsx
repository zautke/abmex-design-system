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
export const ComboBoxLabel = ComboBox.Label as Part<ComboBoxLabelProps>;
/** `ComboBox.Input` (the ABMEX Input, RAC Input): the text box that filters the options and opens the list as the user types. It renders only inside a ComboBox. */
export const ComboBoxInput = ComboBox.Input as Part<ComboBoxInputProps>;
/** `ComboBox.Button` (the ABMEX Button, ghost and small; RAC Button): opens the ComboBox's list without typing. It renders only inside a ComboBox; give it an `aria-label` when it shows only an icon. */
export const ComboBoxButton = ComboBox.Button as Part<ComboBoxButtonProps>;
/** `ComboBox.Value` (RAC ComboBoxValue): shows the selected option outside the input, or the placeholder. It renders only inside a ComboBox. */
export const ComboBoxValue = ComboBox.Value as Part<ComboBoxValueProps>;
/** `ComboBox.Popover` (the ABMEX Popover, RAC Popover): the overlay that holds the ComboBox's list, at least as wide as the input. It renders only inside a ComboBox, which opens and places it. */
export const ComboBoxPopover = ComboBox.Popover as Part<ComboBoxPopoverProps>;
/** `ComboBox.ListBox` (the ABMEX ListBox, RAC ListBox): the filtered options, as `ListBox.Item`s. It renders only inside the ComboBox's Popover; the ComboBox owns its items, filtering and selection. */
export const ComboBoxListBox = ComboBox.ListBox as Part<ComboBoxListBoxProps>;
/** `ComboBox.Description` (the ABMEX Text in RAC's "description" slot): help text the ComboBox's input is described by. It renders only inside a ComboBox. */
export const ComboBoxDescription = ComboBox.Description as Part<ComboBoxDescriptionProps>;
/** `ComboBox.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the ComboBox is invalid. It renders only inside a ComboBox. */
export const ComboBoxFieldError = ComboBox.FieldError as Part<ComboBoxFieldErrorProps>;
