// React Aria's hooks examples for TextField, SearchField, NumberField, Meter,
// ProgressBar and Slider, styled with ABMEX tokens (story support, not exported).
import { useRef, type ReactNode } from 'react';
import { useLocale } from 'react-aria/I18nProvider';
import { mergeProps } from 'react-aria/mergeProps';
import { useButton, type AriaButtonProps } from 'react-aria/useButton';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useMeter, type AriaMeterProps } from 'react-aria/useMeter';
import { useNumberField, type AriaNumberFieldProps } from 'react-aria/useNumberField';
import { useNumberFormatter } from 'react-aria/useNumberFormatter';
import { useProgressBar, type AriaProgressBarProps } from 'react-aria/useProgressBar';
import { useSearchField, type AriaSearchFieldProps } from 'react-aria/useSearchField';
import { useSlider, useSliderThumb, type AriaSliderProps, type AriaSliderThumbOptions } from 'react-aria/useSlider';
import { useTextField, type AriaTextFieldProps } from 'react-aria/useTextField';
import { VisuallyHidden } from 'react-aria/VisuallyHidden';
import { useNumberFieldState } from 'react-stately/useNumberFieldState';
import { useSearchFieldState } from 'react-stately/useSearchFieldState';
import { useSliderState, type SliderState } from 'react-stately/useSliderState';
import { look, useMark } from './shared';

const fieldLook = `flex w-64 flex-col gap-1 rounded-base ${look.mark}`;

export function TextField(props: AriaTextFieldProps) {
  const ref = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps, descriptionProps, errorMessageProps, isInvalid, validationErrors } = useTextField(props, ref);
  return (
    <div {...useMark('useTextField')} className={fieldLook}>
      <label {...labelProps} className={look.label}>{props.label}</label>
      <input {...inputProps} ref={ref} className={`${look.input} aria-invalid:border-danger`} />
      {props.description && <div {...descriptionProps} className={look.description}>{props.description}</div>}
      {isInvalid && <div {...errorMessageProps} className={look.error}>{validationErrors.join(' ')}</div>}
    </div>
  );
}

/** A button built from the button props a field hook returns (clear, increment, decrement). */
function FieldButton(props: AriaButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { buttonProps, isPressed } = useButton(props, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, focusProps)}
      ref={ref}
      className={`${look.button} h-8 w-8 px-0`}
      data-pressed={isPressed || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={props.isDisabled || undefined}>
      {props.children}
    </button>
  );
}

export function SearchField(props: AriaSearchFieldProps) {
  const state = useSearchFieldState(props);
  const ref = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps, clearButtonProps } = useSearchField(props, state, ref);
  return (
    <div {...useMark('useSearchField')} className={fieldLook}>
      <label {...labelProps} className={look.label}>{props.label}</label>
      <div className="flex gap-1">
        <input {...inputProps} ref={ref} className={`${look.input} min-w-0 flex-1 [&::-webkit-search-cancel-button]:hidden`} />
        {state.value !== '' && <FieldButton {...clearButtonProps}>✕</FieldButton>}
      </div>
    </div>
  );
}

export function NumberField(props: AriaNumberFieldProps) {
  const { locale } = useLocale();
  const state = useNumberFieldState({ ...props, locale });
  const inputRef = useRef<HTMLInputElement>(null);
  const { labelProps, groupProps, inputProps, incrementButtonProps, decrementButtonProps } = useNumberField(props, state, inputRef);
  return (
    <div {...useMark('useNumberField')} className={fieldLook}>
      <label {...labelProps} className={look.label}>{props.label}</label>
      <div {...groupProps} className="flex gap-1">
        <FieldButton {...decrementButtonProps}>−</FieldButton>
        <input {...inputProps} ref={inputRef} className={`${look.input} min-w-0 flex-1 text-center`} />
        <FieldButton {...incrementButtonProps}>+</FieldButton>
      </div>
    </div>
  );
}

const bar = 'h-2 w-full overflow-hidden rounded-full bg-surface-3';

export interface MeterProps extends AriaMeterProps {
  label?: ReactNode;
}

export function Meter(props: MeterProps) {
  const { value = 0, minValue = 0, maxValue = 100 } = props;
  const { meterProps, labelProps } = useMeter(props);
  const percent = ((value - minValue) / (maxValue - minValue)) * 100;
  return (
    <div {...meterProps} {...useMark('useMeter')} className={fieldLook}>
      <div className="flex justify-between text-sm">
        <span {...labelProps}>{props.label}</span>
        <span>{meterProps['aria-valuetext']}</span>
      </div>
      <div className={bar}>
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export interface ProgressBarProps extends AriaProgressBarProps {
  label?: ReactNode;
}

export function ProgressBar(props: ProgressBarProps) {
  const { value = 0, minValue = 0, maxValue = 100, isIndeterminate } = props;
  const { progressBarProps, labelProps } = useProgressBar(props);
  const percent = ((value - minValue) / (maxValue - minValue)) * 100;
  return (
    <div {...progressBarProps} {...useMark('useProgressBar')} className={fieldLook}>
      <div className="flex justify-between text-sm">
        <span {...labelProps}>{props.label}</span>
        {!isIndeterminate && <span>{progressBarProps['aria-valuetext']}</span>}
      </div>
      <div className={bar}>
        <div className={`h-full bg-primary ${isIndeterminate ? 'w-1/3 motion-safe:animate-pulse-subtle' : ''}`} style={isIndeterminate ? undefined : { width: `${percent}%` }} />
      </div>
    </div>
  );
}

export interface SliderProps extends AriaSliderProps {
  /** Accessible names for the thumbs, one per value. */
  thumbLabels?: string[];
}

export function Slider({ thumbLabels, ...props }: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const numberFormatter = useNumberFormatter();
  const state = useSliderState({ ...props, numberFormatter });
  const { groupProps, trackProps, labelProps, outputProps } = useSlider(props, state, trackRef);
  const start = state.values.length > 1 ? state.getThumbPercent(0) * 100 : 0;
  const end = state.getThumbPercent(state.values.length - 1) * 100;
  return (
    <div {...groupProps} {...useMark('useSlider')} className={fieldLook}>
      <div className="flex justify-between text-sm">
        {props.label && <label {...labelProps}>{props.label}</label>}
        <output {...outputProps}>{state.values.map((_, i) => state.getThumbValueLabel(i)).join(' – ')}</output>
      </div>
      <div {...trackProps} ref={trackRef} className="relative h-6 w-full">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-3" />
        <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary" style={{ insetInlineStart: `${start}%`, width: `${end - start}%` }} />
        {state.values.map((_, i) => <SliderThumb key={i} index={i} state={state} trackRef={trackRef} aria-label={thumbLabels?.[i]} />)}
      </div>
    </div>
  );
}

export function SliderThumb({ state, trackRef, index, ...props }: Omit<AriaSliderThumbOptions, 'inputRef'> & { state: SliderState }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { thumbProps, inputProps, isDragging } = useSliderThumb({ ...props, index, trackRef, inputRef }, state);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <div
      {...thumbProps}
      {...useMark('useSliderThumb')}
      className={`top-1 size-4 rounded-full border border-primary bg-surface shadow-overlay data-dragging:bg-primary-soft ${look.focusRing} ${look.mark}`}
      data-dragging={isDragging || undefined}
      data-focus-visible={isFocusVisible || undefined}>
      <VisuallyHidden>
        <input ref={inputRef} {...mergeProps(inputProps, focusProps)} />
      </VisuallyHidden>
    </div>
  );
}
