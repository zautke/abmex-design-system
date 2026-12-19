// ColorSwatch: an atom on RAC ColorSwatch. RAC draws the color (with a checkerboard under transparency) as its default style and labels it with the color name.
import type { Ref } from 'react';
import { ColorSwatch as RACColorSwatch, type ColorSwatchProps as RACColorSwatchProps } from 'react-aria-components/ColorSwatch';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** ColorSwatch's look as a recipe (OD-1). */
export const colorSwatchVariants = tv({ base: "size-8 shrink-0 rounded-base" });

export type ColorSwatchOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorSwatch?: ColorSwatchOwnProps }
}

export interface ColorSwatchProps extends RACColorSwatchProps, ColorSwatchOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorSwatch` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ColorSwatch'
   */
  className?: RACColorSwatchProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const ColorSwatch = atomOf<ColorSwatchProps, object>('ColorSwatch', RACColorSwatch, (own) => colorSwatchVariants(own), []);
