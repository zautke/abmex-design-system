// Slider: a compound on RAC Slider. RAC's root owns the value(s), stepping,
// locale formatting, pointer and keyboard dragging and ids; the parts get them
// through RAC's slider contexts (CCC-7). Pattern-only RAC pieces are dot parts
// (CCC-6): Output (SliderOutput), Track (SliderTrack), Fill (SliderFill),
// Thumb (SliderThumb). The label is the ABMEX Label.
import type { ReactElement, Ref } from 'react';
import {
  Slider as RACSlider,
  SliderFill as RACSliderFill,
  SliderOutput as RACSliderOutput,
  SliderThumb as RACSliderThumb,
  SliderTrack as RACSliderTrack,
  type SliderFillProps as RACSliderFillProps,
  type SliderOutputProps as RACSliderOutputProps,
  type SliderProps as RACSliderProps,
  type SliderRenderProps,
  type SliderThumbProps as RACSliderThumbProps,
  type SliderTrackProps as RACSliderTrackProps,
} from 'react-aria-components/Slider';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Label, type LabelProps } from '../Label/Label';

/** Slider's look as a recipe, one function per part (OD-1). */
export const sliderVariants = tv({
  slots: {
    root: 'grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 orientation-vertical:grid-cols-1',
    label: '',
    output: 'text-sm text-fg-muted tabular-nums',
    track: 'col-span-2 relative h-5 w-full orientation-vertical:h-40 orientation-vertical:w-5 before:absolute before:inset-x-0 before:top-1/2 before:h-1 before:-translate-y-1/2 before:rounded-base before:bg-surface-3 disabled:opacity-disabled orientation-vertical:before:inset-x-auto orientation-vertical:before:inset-y-0 orientation-vertical:before:left-1/2 orientation-vertical:before:h-full orientation-vertical:before:w-1 orientation-vertical:before:translate-y-0 orientation-vertical:before:-translate-x-1/2',
    // RAC sizes the fill inline: the travel axis by value, the cross axis at 100%. The cross axis is narrowed to the
    // rail's thickness with important utilities, the only thing that outranks an inline style.
    fill: 'absolute rounded-base bg-primary in-data-[orientation=horizontal]:top-1/2 in-data-[orientation=horizontal]:h-1! in-data-[orientation=horizontal]:-translate-y-1/2 in-data-[orientation=vertical]:left-1/2 in-data-[orientation=vertical]:w-1! in-data-[orientation=vertical]:-translate-x-1/2',
    thumb: [
      'top-1/2 in-data-[orientation=vertical]:left-1/2 size-4 rounded-base border border-primary bg-surface shadow-overlay transition-colors duration-fast',
      'dragging:bg-primary focus-visible:outline-solid focus-visible:outline-focus focus-visible:outline-(length:--ring-width) focus-visible:outline-offset-(--ring-offset)',
    ],
  },
});
const styles = sliderVariants();

export type SliderOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Slider?: SliderOwnProps }
}

export interface SliderProps<T extends number | number[] = number | number[]> extends RACSliderProps<T>, SliderOwnProps {
  /**
   * Classes added after the identity class `abmex-Slider` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Slider'
   */
  className?: RACSliderProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export type SliderLabelProps = LabelProps;
export interface SliderOutputProps extends RACSliderOutputProps {
  ref?: Ref<HTMLOutputElement>;
}
export interface SliderTrackProps extends RACSliderTrackProps {
  ref?: Ref<HTMLDivElement>;
}
export interface SliderFillProps extends RACSliderFillProps {
  ref?: Ref<HTMLDivElement>;
}
export interface SliderThumbProps extends RACSliderThumbProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Slider');

function Root<T extends number | number[]>(input: SliderProps<T>) {
  const { unstyled, className, ...props } = useDefaults('Slider', input);
  return (
    <Scope value={{ unstyled }}>
      <RACSlider<T> data-slot="slider" {...props} className={composeClassName<SliderRenderProps>(className, unstyled, 'abmex-Slider', () => styles.root())} />
    </Scope>
  );
}

/** `Slider` (root) with `.Label`, `.Output`, `.Track`, `.Fill`, `.Thumb`. */
export const Slider = Object.assign(Root, {
  Label: partOf<SliderLabelProps>(usePart, 'Slider', 'Label', Label),
  Output: partOf<SliderOutputProps>(usePart, 'Slider', 'Output', RACSliderOutput, { rac: true, defaults: styles.output() }),
  Track: partOf<SliderTrackProps>(usePart, 'Slider', 'Track', RACSliderTrack, { rac: true, defaults: styles.track() }),
  Fill: partOf<SliderFillProps>(usePart, 'Slider', 'Fill', RACSliderFill, { rac: true, defaults: styles.fill() }),
  Thumb: partOf<SliderThumbProps>(usePart, 'Slider', 'Thumb', RACSliderThumb, { rac: true, defaults: styles.thumb() }),
}) as (<T extends number | number[]>(props: SliderProps<T>) => ReactElement) & {
  Label: (props: SliderLabelProps) => ReactElement;
  Output: (props: SliderOutputProps) => ReactElement;
  Track: (props: SliderTrackProps) => ReactElement;
  Fill: (props: SliderFillProps) => ReactElement;
  Thumb: (props: SliderThumbProps) => ReactElement;
};
