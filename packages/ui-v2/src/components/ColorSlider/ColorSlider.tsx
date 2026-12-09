// ColorSlider: a compound on RAC ColorSlider (one color channel). RAC owns the
// channel value, dragging, keyboard stepping and the track gradient (the
// track's default style); it reuses Slider's Output and Track pieces, exposed
// here as ColorSlider's own dot parts. The label is the ABMEX Label; the thumb
// is the ABMEX ColorThumb.
//
// Parts: Label, Output (RAC SliderOutput), Track (RAC SliderTrack).
import type { ReactElement, Ref } from 'react';
import { ColorSlider as RACColorSlider, type ColorSliderProps as RACColorSliderProps, type ColorSliderRenderProps } from 'react-aria-components/ColorSlider';
import { SliderOutput as RACSliderOutput, SliderTrack as RACSliderTrack, type SliderOutputProps as RACSliderOutputProps, type SliderTrackProps as RACSliderTrackProps } from 'react-aria-components/Slider';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Label, type LabelProps } from '../Label/Label';

/** ColorSlider's look as a recipe, one function per part (OD-1). */
export const colorSliderVariants = tv({
  slots: {
    root: 'grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 text-sm text-fg data-[orientation=vertical]:grid-cols-1',
    label: '',
    output: 'text-fg-muted tabular-nums',
    track: 'col-span-2 h-6 w-full rounded-base data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-6 data-disabled:opacity-disabled',
  },
});
const styles = colorSliderVariants();

export type ColorSliderOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorSlider?: ColorSliderOwnProps }
}

export interface ColorSliderProps extends RACColorSliderProps, ColorSliderOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorSlider` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ColorSlider'
   */
  className?: RACColorSliderProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type ColorSliderLabelProps = LabelProps;
export interface ColorSliderOutputProps extends RACSliderOutputProps {
  ref?: Ref<HTMLOutputElement>;
}
export interface ColorSliderTrackProps extends RACSliderTrackProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('ColorSlider');

function Root(input: ColorSliderProps) {
  const { unstyled, className, ...props } = useDefaults('ColorSlider', input);
  return (
    <Scope value={{ unstyled }}>
      <RACColorSlider data-slot="color-slider" {...props} className={composeClassName<ColorSliderRenderProps>(className, unstyled, 'abmex-ColorSlider', () => styles.root())} />
    </Scope>
  );
}

/** `ColorSlider` (root) with `.Label`, `.Output`, `.Track`; put an ABMEX ColorThumb in the Track. */
export const ColorSlider = Object.assign(Root, {
  Label: partOf<ColorSliderLabelProps>(usePart, 'ColorSlider', 'Label', Label),
  Output: partOf<ColorSliderOutputProps>(usePart, 'ColorSlider', 'Output', RACSliderOutput, { rac: true, defaults: styles.output() }) as (props: ColorSliderOutputProps) => ReactElement,
  Track: partOf<ColorSliderTrackProps>(usePart, 'ColorSlider', 'Track', RACSliderTrack, { rac: true, defaults: styles.track() }) as (props: ColorSliderTrackProps) => ReactElement,
});
