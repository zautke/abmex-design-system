// Slider — a number, or a range of numbers, picked along a track.
//
//   <Slider aria-label="Volume" defaultValue={50} />
//   <Slider defaultValue={[20, 80]}>
//     <Slider.Label>Price</Slider.Label>
//     <Slider.Output>{([lo, hi]) => `${lo}–${hi}`}</Slider.Output>
//   </Slider>
//
// Children sit above the track; the track, fill and one thumb per value are
// always rendered. Arrow keys step, Page Up/Down step by a tenth, Home/End jump
// to the ends. `ref` on the root reaches the first thumb's native <input>.

import { useImperativeHandle, useRef } from 'react';
import type { ComponentPropsWithRef, ReactNode, Ref } from 'react';
import { Slider as EngineSlider } from '@heroui/react';
import { cn } from '../../utils/cn';
import { FieldContext, renderElement, renderRoot, useField, useUnstyled } from '../../internal/field';
import type { FieldState, PartProps, RootContractProps } from '../../internal/field';
import { Label } from '../Label';

export interface SliderProps<T extends number | number[] = number> extends RootContractProps<FieldState> {
  /** One number, or one per thumb. */
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Called once when a drag or key press ends. */
  onValueCommit?: (value: T) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Formats `Slider.Output` and the value read to assistive technology. */
  formatOptions?: Intl.NumberFormatOptions;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  /** Track thickness and thumb size. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  name?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /** Reaches the first thumb's native <input type="range">. */
  ref?: Ref<HTMLInputElement>;
  children?: ReactNode;
}

const TRACK = { sm: 'h-1', md: 'h-2', lg: 'h-3' } as const;
const THUMB = { sm: 'size-3.5', md: 'size-5', lg: 'size-6' } as const;

function Root<T extends number | number[] = number>({
  as, unstyled = false, slots, slotProps, className, style,
  value, defaultValue, onValueChange, onValueCommit, min, max, step, formatOptions, orientation = 'horizontal',
  disabled = false, size = 'md', name, ref, children, ...rest
}: SliderProps<T>) {
  const state: FieldState = { unstyled, disabled, readOnly: false, invalid: false, required: false };
  const first = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => first.current as HTMLInputElement, []);
  const current = value ?? defaultValue;
  const thumbs = Array.isArray(current) ? current.length : 1;
  const vertical = orientation === 'vertical';
  return (
    <EngineSlider
      {...rest}
      value={value}
      defaultValue={defaultValue}
      onChange={onValueChange as (v: number | number[]) => void}
      onChangeEnd={onValueCommit as (v: number | number[]) => void}
      minValue={min}
      maxValue={max}
      step={step}
      formatOptions={formatOptions}
      orientation={orientation}
      isDisabled={disabled}
      render={renderRoot({ as, slots, slotProps, className, style }, state, 'div', 'slider',
        cn('flex w-full flex-col gap-2 data-disabled:opacity-disabled', vertical && 'h-full w-auto'))}
    >
      <FieldContext value={{ slot: 'slider', name: 'Slider', state }}>
        {children ? <div data-slot="slider-header" className={unstyled ? undefined : 'flex items-center justify-between gap-3'}>{children}</div> : null}
        <EngineSlider.Track
          render={renderElement({
            tag: 'div', slot: 'slider-track', unstyled,
            classes: cn('relative rounded-full bg-surface-3', vertical ? 'h-full w-2' : cn('w-full', TRACK[size])),
          })}
        >
          <EngineSlider.Fill render={renderElement({ tag: 'div', slot: 'slider-fill', unstyled, classes: 'absolute rounded-full bg-primary' + (vertical ? ' w-full' : ' h-full') })} />
          {Array.from({ length: thumbs }, (_, index) => (
            <EngineSlider.Thumb
              key={index}
              index={index}
              name={name}
              inputRef={index === 0 ? first : undefined}
              render={renderElement({
                tag: 'div', slot: 'slider-thumb', unstyled,
                classes: cn(vertical ? 'left-1/2 -translate-x-1/2' : 'top-1/2 -translate-y-1/2', 'rounded-full border-2 border-primary bg-field shadow-field',
                  'data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus data-dragging:scale-110',
                  THUMB[size]),
              })}
            />
          ))}
        </EngineSlider.Track>
      </FieldContext>
    </EngineSlider>
  );
}

export interface SliderOutputProps extends PartProps, Omit<ComponentPropsWithRef<'output'>, 'className' | 'style' | 'children'> {
  /** Defaults to the formatted value(s). A function receives the values, one per thumb. */
  children?: ReactNode | ((values: number[]) => ReactNode);
}

/** The current value as text, kept in sync with the thumbs. */
function Output({ as, unstyled, className, style, children, ...rest }: SliderOutputProps) {
  useField('Slider.Output', '<Slider>');
  return (
    <EngineSlider.Output
      render={renderElement({
        tag: 'output', slot: 'slider-output', unstyled: useUnstyled(unstyled), as,
        classes: 'font-mono text-sm tabular-nums text-fg-muted',
        props: { ...rest, className, style },
      })}
    >
      {typeof children === 'function'
        ? ({ state }: { state: { values: number[] } }) => children(state.values)
        : children}
    </EngineSlider.Output>
  );
}

export const Slider = Object.assign(Root, { Label, Output });
