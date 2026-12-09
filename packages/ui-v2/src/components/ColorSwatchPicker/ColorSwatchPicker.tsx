// ColorSwatchPicker: an atom with one dot part on RAC ColorSwatchPicker (a
// listbox of colors). RAC owns selection and keyboard navigation; Item
// (ColorSwatchPickerItem) is its pattern-only part, and each item shows an
// ABMEX ColorSwatch, which RAC's item context fills with the item's color.
import type { ReactElement, Ref } from 'react';
import {
  ColorSwatchPicker as RACColorSwatchPicker,
  ColorSwatchPickerItem as RACColorSwatchPickerItem,
  type ColorSwatchPickerItemProps as RACColorSwatchPickerItemProps,
  type ColorSwatchPickerProps as RACColorSwatchPickerProps,
  type ColorSwatchPickerRenderProps,
} from 'react-aria-components/ColorSwatchPicker';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** ColorSwatchPicker's look as a recipe, one function per part (OD-1). */
export const colorSwatchPickerVariants = tv({
  slots: {
    root: 'flex flex-wrap gap-1',
    item: 'rounded-base p-0.5 outline-none data-selected:ring-(length:--ring-width) data-selected:ring-primary data-focus-visible:outline-solid data-focus-visible:outline-focus',
  },
});
const styles = colorSwatchPickerVariants();

export type ColorSwatchPickerOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorSwatchPicker?: ColorSwatchPickerOwnProps }
}

export interface ColorSwatchPickerProps extends RACColorSwatchPickerProps, ColorSwatchPickerOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorSwatchPicker` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ColorSwatchPicker'
   */
  className?: RACColorSwatchPickerProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface ColorSwatchPickerItemProps extends RACColorSwatchPickerItemProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('ColorSwatchPicker');

function Root(input: ColorSwatchPickerProps) {
  const { unstyled, className, ...props } = useDefaults('ColorSwatchPicker', input);
  return (
    <Scope value={{ unstyled }}>
      <RACColorSwatchPicker data-slot="color-swatch-picker" {...props} className={composeClassName<ColorSwatchPickerRenderProps>(className, unstyled, 'abmex-ColorSwatchPicker', () => styles.root())} />
    </Scope>
  );
}

/** `ColorSwatchPicker` (root) with `.Item`; put an ABMEX ColorSwatch in each item. */
export const ColorSwatchPicker = Object.assign(Root, {
  Item: partOf<ColorSwatchPickerItemProps>(usePart, 'ColorSwatchPicker', 'Item', RACColorSwatchPickerItem, { rac: true, defaults: styles.item() }) as (props: ColorSwatchPickerItemProps) => ReactElement,
});
