// ColorThumb: an atom on RAC ColorThumb. RAC reuses it in ColorArea, ColorSlider and ColorWheel (standalone by CCC-6), which give it its position, color and drag state through context.
import type { Ref } from 'react';
import { ColorThumb as RACColorThumb, type ColorThumbProps as RACColorThumbProps } from 'react-aria-components/ColorThumb';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** ColorThumb's look as a recipe (OD-1). */
export const colorThumbVariants = tv({ base: "size-5 rounded-full border-(length:--ring-width) border-bg shadow-overlay transition-[width,height] duration-fast data-dragging:size-6 data-focus-visible:size-6" });

export type ColorThumbOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorThumb?: ColorThumbOwnProps }
}

export interface ColorThumbProps extends RACColorThumbProps, ColorThumbOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorThumb` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ColorThumb'
   */
  className?: RACColorThumbProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const ColorThumb = atomOf<ColorThumbProps, object>('ColorThumb', RACColorThumb, (own) => colorThumbVariants(own), []);
