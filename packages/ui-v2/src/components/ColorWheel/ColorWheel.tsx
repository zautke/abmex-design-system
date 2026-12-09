// ColorWheel: an atom with one dot part on RAC ColorWheel (hue). RAC owns the
// angle, dragging and keyboard stepping; Track (ColorWheelTrack) is its
// pattern-only part and draws the hue ring as RAC's default style. The thumb
// is the ABMEX ColorThumb.
import type { ReactElement, Ref } from 'react';
import {
  ColorWheel as RACColorWheel,
  ColorWheelTrack as RACColorWheelTrack,
  type ColorWheelProps as RACColorWheelProps,
  type ColorWheelRenderProps,
  type ColorWheelTrackProps as RACColorWheelTrackProps,
} from 'react-aria-components/ColorWheel';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** ColorWheel's look as a recipe, one function per part (OD-1). */
export const colorWheelVariants = tv({ slots: { root: 'shrink-0 data-disabled:opacity-disabled', track: '' } });
const styles = colorWheelVariants();

export type ColorWheelOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorWheel?: ColorWheelOwnProps }
}

export interface ColorWheelProps extends RACColorWheelProps, ColorWheelOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorWheel` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ColorWheel'
   */
  className?: RACColorWheelProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface ColorWheelTrackProps extends RACColorWheelTrackProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('ColorWheel');

function Root(input: ColorWheelProps) {
  const { unstyled, className, ...props } = useDefaults('ColorWheel', input);
  return (
    <Scope value={{ unstyled }}>
      <RACColorWheel data-slot="color-wheel" {...props} className={composeClassName<ColorWheelRenderProps>(className, unstyled, 'abmex-ColorWheel', () => styles.root())} />
    </Scope>
  );
}

/** `ColorWheel` (root) with `.Track`; put an ABMEX ColorThumb beside the Track. */
export const ColorWheel = Object.assign(Root, {
  Track: partOf<ColorWheelTrackProps>(usePart, 'ColorWheel', 'Track', RACColorWheelTrack, { rac: true, defaults: styles.track() }) as (props: ColorWheelTrackProps) => ReactElement,
});
