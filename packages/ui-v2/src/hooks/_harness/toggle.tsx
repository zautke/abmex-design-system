// React Aria's hooks examples for Checkbox, CheckboxGroup, Switch and RadioGroup,
// styled with ABMEX tokens (story support, not exported).
import { createContext, useContext, useRef, type ReactNode } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { useCheckbox, type AriaCheckboxProps } from 'react-aria/useCheckbox';
import {
  useCheckboxGroup,
  useCheckboxGroupItem,
  type AriaCheckboxGroupItemProps,
  type AriaCheckboxGroupProps,
} from 'react-aria/useCheckboxGroup';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useRadio, useRadioGroup, type AriaRadioGroupProps, type AriaRadioProps } from 'react-aria/useRadioGroup';
import { useSwitch, type AriaSwitchProps } from 'react-aria/useSwitch';
import { VisuallyHidden } from 'react-aria/VisuallyHidden';
import { useCheckboxGroupState, type CheckboxGroupState } from 'react-stately/useCheckboxGroupState';
import { useRadioGroupState, type RadioGroupState } from 'react-stately/useRadioGroupState';
import { useToggleState } from 'react-stately/useToggleState';
import { look, useMark } from './shared';

const control = `flex items-center gap-2 text-sm text-fg data-disabled:opacity-disabled ${look.mark}`;
const box =
  'grid size-4 shrink-0 place-items-center rounded-base border border-border-strong bg-surface text-primary-fg group-data-selected:border-primary group-data-selected:bg-primary group-data-invalid:border-danger group-data-focus-visible:outline-solid group-data-focus-visible:outline-focus group-data-focus-visible:outline-(length:--ring-width) group-data-focus-visible:outline-offset-(--ring-offset)';

function Check({ indeterminate }: { indeterminate?: boolean }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="size-3 fill-none stroke-current stroke-3">
      {indeterminate ? <path d="M3 9h12" /> : <polyline points="2 9 7 14 16 4" className="hidden group-data-selected:inline" />}
    </svg>
  );
}

export function Checkbox(props: AriaCheckboxProps) {
  const state = useToggleState(props);
  const ref = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps, isSelected, isDisabled, isInvalid } = useCheckbox(props, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <label
      {...labelProps}
      {...useMark('useCheckbox')}
      className={`group ${control}`}
      data-selected={isSelected || props.isIndeterminate || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}>
      {/* A visually hidden native input carries the semantics; the box is decoration. */}
      <VisuallyHidden elementType="span">
        <input {...mergeProps(inputProps, focusProps)} ref={ref} />
      </VisuallyHidden>
      <span className={box}><Check indeterminate={props.isIndeterminate} /></span>
      {props.children}
    </label>
  );
}

const CheckboxGroupContext = createContext<CheckboxGroupState | null>(null);

export interface CheckboxGroupProps extends AriaCheckboxGroupProps {
  children?: ReactNode;
}

export function CheckboxGroup({ children, ...props }: CheckboxGroupProps) {
  const state = useCheckboxGroupState(props);
  const { groupProps, labelProps, descriptionProps } = useCheckboxGroup(props, state);
  return (
    <div {...groupProps} {...useMark('useCheckboxGroup')} className={`flex flex-col gap-2 rounded-base ${look.mark}`}>
      <span {...labelProps} className={look.label}>{props.label}</span>
      <CheckboxGroupContext.Provider value={state}>{children}</CheckboxGroupContext.Provider>
      {props.description && <span {...descriptionProps} className={look.description}>{props.description}</span>}
    </div>
  );
}

export function CheckboxGroupItem(props: AriaCheckboxGroupItemProps) {
  const state = useContext(CheckboxGroupContext)!;
  const ref = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps, isSelected, isDisabled } = useCheckboxGroupItem(props, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <label
      {...labelProps}
      {...useMark('useCheckboxGroupItem')}
      className={`group ${control}`}
      data-selected={isSelected || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}>
      <VisuallyHidden elementType="span">
        <input {...mergeProps(inputProps, focusProps)} ref={ref} />
      </VisuallyHidden>
      <span className={box}><Check /></span>
      {props.children}
    </label>
  );
}

/** The CheckboxGroup example: three items sharing one group state. */
export function CheckboxGroupExample(props: CheckboxGroupProps) {
  return (
    <CheckboxGroup label="Sports" defaultValue={['soccer']} {...props}>
      <CheckboxGroupItem value="soccer">Soccer</CheckboxGroupItem>
      <CheckboxGroupItem value="baseball">Baseball</CheckboxGroupItem>
      <CheckboxGroupItem value="basketball">Basketball</CheckboxGroupItem>
    </CheckboxGroup>
  );
}

export function Switch(props: AriaSwitchProps) {
  const state = useToggleState(props);
  const ref = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps, isSelected, isDisabled } = useSwitch(props, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <label
      {...labelProps}
      {...useMark('useSwitch')}
      className={`group ${control}`}
      data-selected={isSelected || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}>
      <VisuallyHidden elementType="span">
        <input {...mergeProps(inputProps, focusProps)} ref={ref} />
      </VisuallyHidden>
      <span className={`${box} h-5 w-9 justify-items-start rounded-full px-0.5 group-data-selected:justify-items-end`}>
        <span className="size-3.5 rounded-full bg-fg-muted transition-transform duration-fast group-data-selected:bg-primary-fg" />
      </span>
      {props.children}
    </label>
  );
}

const RadioContext = createContext<RadioGroupState | null>(null);

export interface RadioGroupProps extends AriaRadioGroupProps {
  children?: ReactNode;
}

export function RadioGroup({ children, ...props }: RadioGroupProps) {
  const state = useRadioGroupState(props);
  const { radioGroupProps, labelProps } = useRadioGroup(props, state);
  return (
    <div
      {...radioGroupProps}
      {...useMark('useRadioGroup')}
      className={`flex gap-2 rounded-base data-[orientation=vertical]:flex-col ${look.mark}`}
      data-orientation={props.orientation ?? 'vertical'}>
      <span {...labelProps} className={look.label}>{props.label}</span>
      <RadioContext.Provider value={state}>{children}</RadioContext.Provider>
    </div>
  );
}

export function Radio(props: AriaRadioProps) {
  const state = useContext(RadioContext)!;
  const ref = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps, isSelected, isDisabled } = useRadio(props, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <label
      {...labelProps}
      {...useMark('useRadio')}
      className={`group ${control}`}
      data-selected={isSelected || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}>
      <VisuallyHidden elementType="span">
        <input {...mergeProps(inputProps, focusProps)} ref={ref} />
      </VisuallyHidden>
      <span className={`${box} rounded-full`}>
        <span className="hidden size-1.5 rounded-full bg-primary-fg group-data-selected:block" />
      </span>
      {props.children}
    </label>
  );
}

/** The RadioGroup example: three radios sharing one group state. */
export function RadioGroupExample(props: RadioGroupProps) {
  return (
    <RadioGroup label="Favorite pet" defaultValue="dogs" {...props}>
      <Radio value="dogs">Dog</Radio>
      <Radio value="cats">Cat</Radio>
      <Radio value="dragon">Dragon</Radio>
    </RadioGroup>
  );
}
