// Docgen for ColorSwatchPicker's parts (see ./docs.ts).
import { ColorSwatchPicker, type ColorSwatchPickerItemProps } from '../../../components/ColorSwatchPicker/ColorSwatchPicker';
import type { Part } from './docs';

/** `ColorSwatchPicker.Item` (RAC ColorSwatchPickerItem): one selectable `color`, usually showing a ColorSwatch. It renders only inside a ColorSwatchPicker, which owns selection and arrow-key focus. */
export const ColorSwatchPickerItem = ColorSwatchPicker.Item as Part<ColorSwatchPickerItemProps, {
  /**
   * Classes added after the identity class `abmex-ColorSwatchPicker-Item` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorSwatchPicker-Item'
   */
  className?: ColorSwatchPickerItemProps['className'];
}>;
