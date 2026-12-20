// React Aria's hooks examples for ColorArea, ColorSlider, ColorWheel,
// ColorField, ColorChannelField and ColorSwatch, styled with ABMEX tokens
// (story support, not exported). Colors come from story args.
import { useRef } from 'react';
import { useLocale } from 'react-aria/I18nProvider';
import { useColorArea, type AriaColorAreaProps } from 'react-aria/useColorArea';
import { useColorChannelField, useColorField, type AriaColorChannelFieldProps, type AriaColorFieldProps } from 'react-aria/useColorField';
import { useColorSlider, type AriaColorSliderProps } from 'react-aria/useColorSlider';
import { useColorSwatch, type AriaColorSwatchProps } from 'react-aria/useColorSwatch';
import { useColorWheel, type AriaColorWheelProps } from 'react-aria/useColorWheel';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useColorAreaState } from 'react-stately/useColorAreaState';
import { useColorChannelFieldState, useColorFieldState } from 'react-stately/useColorFieldState';
import { useColorSliderState } from 'react-stately/useColorSliderState';
import { useColorWheelState } from 'react-stately/useColorWheelState';
import { look, useMark } from './shared';

// A checkerboard behind a color shows its transparency; drawn from surface tokens.
const checkerboard = 'repeating-conic-gradient(var(--surface-3) 0% 25%, var(--surface) 0% 50%) 50% / 1rem 1rem';
const thumb = `size-5 rounded-full border-2 border-bg shadow-overlay ${look.focusRing}`;

export function ColorArea(props: AriaColorAreaProps) {
  const inputXRef = useRef<HTMLInputElement>(null);
  const inputYRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const state = useColorAreaState(props);
  const { colorAreaProps, xInputProps, yInputProps, thumbProps } = useColorArea({ ...props, inputXRef, inputYRef, containerRef }, state);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <div {...colorAreaProps} {...useMark('useColorArea')} ref={containerRef} className={`size-48 rounded-base data-disabled:opacity-disabled ${look.mark}`} data-disabled={props.isDisabled || undefined}>
      <div {...thumbProps} className={thumb} data-focus-visible={isFocusVisible || undefined} style={{ ...thumbProps.style, background: state.getDisplayColor().toString('css') }}>
        {/* Two visually hidden range inputs drive the X and Y channels. */}
        <input ref={inputXRef} {...xInputProps} {...focusProps} />
        <input ref={inputYRef} {...yInputProps} {...focusProps} />
      </div>
    </div>
  );
}

export interface ColorSliderProps extends AriaColorSliderProps {
  label?: string;
}

export function ColorSlider(props: ColorSliderProps) {
  const { locale } = useLocale();
  const state = useColorSliderState({ ...props, locale });
  const trackRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const label = props.label || state.value.getChannelName(props.channel, locale);
  const { trackProps, thumbProps, inputProps, labelProps, outputProps } = useColorSlider({ ...props, label, trackRef, inputRef }, state);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <div {...useMark('useColorSlider')} className={`flex w-56 flex-col gap-1 rounded-base ${look.mark}`}>
      <div className="flex justify-between text-sm">
        <label {...labelProps}>{label}</label>
        <output {...outputProps}>{state.value.formatChannelValue(props.channel, locale)}</output>
      </div>
      <div {...trackProps} ref={trackRef} className="h-7 w-full rounded-base" style={{ ...trackProps.style, background: `${trackProps.style?.background}, ${checkerboard}` }}>
        <div {...thumbProps} className={`${thumb} top-1`} data-focus-visible={isFocusVisible || undefined} style={{ ...thumbProps.style, background: state.getDisplayColor().toString('css') }}>
          <input ref={inputRef} {...inputProps} {...focusProps} />
        </div>
      </div>
    </div>
  );
}

// useColorWheel takes its radii in CSS pixels: 6rem and 4.5rem at the default root size.
const OUTER_RADIUS = 96;
const INNER_RADIUS = 72;

export type ColorWheelProps = Omit<AriaColorWheelProps, 'outerRadius' | 'innerRadius'>;

export function ColorWheel(props: ColorWheelProps) {
  const state = useColorWheelState(props);
  const inputRef = useRef<HTMLInputElement>(null);
  const { trackProps, thumbProps, inputProps } = useColorWheel({ ...props, outerRadius: OUTER_RADIUS, innerRadius: INNER_RADIUS }, state, inputRef);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <div {...useMark('useColorWheel')} className={`relative inline-block rounded-full ${look.mark}`}>
      <div {...trackProps} />
      <div {...thumbProps} className={thumb} data-focus-visible={isFocusVisible || undefined} style={{ ...thumbProps.style, background: state.getDisplayColor().toString('css') }}>
        <input ref={inputRef} {...inputProps} {...focusProps} />
      </div>
    </div>
  );
}

export function ColorField(props: AriaColorFieldProps) {
  const state = useColorFieldState(props);
  const inputRef = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps } = useColorField(props, state, inputRef);
  return (
    <div {...useMark('useColorField')} className={`flex w-48 flex-col gap-1 rounded-base ${look.mark}`}>
      <label {...labelProps} className={look.label}>{props.label}</label>
      <input {...inputProps} ref={inputRef} className={look.input} />
    </div>
  );
}

export function ColorChannelField(props: AriaColorChannelFieldProps & { label?: string }) {
  const { locale } = useLocale();
  const state = useColorChannelFieldState({ ...props, locale });
  const inputRef = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps } = useColorChannelField(props, state, inputRef);
  return (
    <div {...useMark('useColorChannelField')} className={`flex w-48 flex-col gap-1 rounded-base ${look.mark}`}>
      <label {...labelProps} className={look.label}>{props.label ?? state.colorValue.getChannelName(props.channel, locale)}</label>
      <input {...inputProps} ref={inputRef} className={look.input} />
    </div>
  );
}

export function ColorSwatch(props: AriaColorSwatchProps) {
  const { colorSwatchProps, color } = useColorSwatch(props);
  return (
    <div
      {...colorSwatchProps}
      {...useMark('useColorSwatch')}
      className={`size-12 rounded-base border border-border ${look.mark}`}
      style={{ ...colorSwatchProps.style, background: `linear-gradient(${color}, ${color}), ${checkerboard}` }}
    />
  );
}
