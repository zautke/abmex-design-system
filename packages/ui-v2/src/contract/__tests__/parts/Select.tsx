// Docgen for Select's parts (see ./docs.ts).
import {
  Select,
  type SelectDescriptionProps,
  type SelectFieldErrorProps,
  type SelectIndicatorProps,
  type SelectLabelProps,
  type SelectListBoxProps,
  type SelectPopoverProps,
  type SelectTriggerProps,
  type SelectValueProps,
} from '../../../components/Select/Select';
import type { Part } from './docs';

/** `Select.Label` (the ABMEX Label, RAC Label): names the Select. It renders only inside a Select, which links it to the trigger. */
export const SelectLabel = Select.Label as Part<SelectLabelProps, {
  /**
   * Classes added after the identity class `abmex-Select-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-Label'
   */
  className?: SelectLabelProps['className'];
}>;
/** `Select.Trigger` (the ABMEX Button, outline; RAC Button): the button that opens the Select's list; it holds `Select.Value` and `Select.Indicator`. It renders only inside a Select. */
export const SelectTrigger = Select.Trigger as Part<SelectTriggerProps, {
  /**
   * Classes added after the identity class `abmex-Select-Trigger` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-Trigger'
   */
  className?: SelectTriggerProps['className'];
}>;
/** `Select.Value` (RAC SelectValue): shows the selected option's text, or the Select's `placeholder`. It renders only inside a Select, usually in its Trigger. */
export const SelectValue = Select.Value as Part<SelectValueProps, {
  /**
   * Classes added after the identity class `abmex-Select-Value` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-Value'
   */
  className?: SelectValueProps['className'];
}>;
/** `Select.Indicator` (ABMEX, no RAC counterpart): the decorative chevron in the Trigger; it turns while the Select is open (`data-open`). Children replace the chevron. It renders only inside a Select. */
export const SelectIndicator = Select.Indicator as Part<SelectIndicatorProps, {
  /**
   * Classes added after the identity class `abmex-Select-Indicator` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-Indicator'
   */
  className?: SelectIndicatorProps['className'];
}>;
/** `Select.Popover` (the ABMEX Popover, RAC Popover): the overlay that holds the Select's list, at least as wide as the trigger. It renders only inside a Select, which opens and places it. */
export const SelectPopover = Select.Popover as Part<SelectPopoverProps, {
  /**
   * Classes added after the identity class `abmex-Select-Popover` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-Popover'
   */
  className?: SelectPopoverProps['className'];
}>;
/** `Select.ListBox` (the ABMEX ListBox, RAC ListBox): the options, as `ListBox.Item`s (and `ListBox.Section`s). It renders only inside the Select's Popover; the Select owns selection. */
export const SelectListBox = Select.ListBox as Part<SelectListBoxProps, {
  /**
   * Classes added after the identity class `abmex-Select-ListBox` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-ListBox'
   */
  className?: SelectListBoxProps['className'];
}>;
/** `Select.Description` (the ABMEX Text in RAC's "description" slot): help text the Select is described by. It renders only inside a Select. */
export const SelectDescription = Select.Description as Part<SelectDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-Select-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-Description'
   */
  className?: SelectDescriptionProps['className'];
}>;
/** `Select.FieldError` (the ABMEX FieldError, RAC FieldError): the validation message, shown only while the Select is invalid. It renders only inside a Select. */
export const SelectFieldError = Select.FieldError as Part<SelectFieldErrorProps, {
  /**
   * Classes added after the identity class `abmex-Select-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Select-FieldError'
   */
  className?: SelectFieldErrorProps['className'];
}>;
