// ColorArea: an atom on RAC ColorArea. RAC owns the two-channel value, pointer and keyboard dragging and the gradient background (its default style); the thumb is the ABMEX ColorThumb.
import type { Ref } from 'react';
import { ColorArea as RACColorArea, type ColorAreaProps as RACColorAreaProps } from 'react-aria-components/ColorArea';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** ColorArea's look as a recipe (OD-1). */
export const colorAreaVariants = tv({ base: "size-48 shrink-0 rounded-base data-disabled:opacity-disabled" });

export type ColorAreaOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorArea?: ColorAreaOwnProps }
}

export interface ColorAreaProps extends RACColorAreaProps, ColorAreaOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorArea` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ColorArea'
   */
  className?: RACColorAreaProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const ColorArea = atomOf<ColorAreaProps, object>('ColorArea', RACColorArea, (own) => colorAreaVariants(own), []);
