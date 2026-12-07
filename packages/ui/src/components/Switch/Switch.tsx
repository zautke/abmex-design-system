// Switch — turns one setting on or off, taking effect at once.
//
//   <Switch defaultChecked>Wi-Fi</Switch>
//   <Switch>Sync<Switch.Description>Uses mobile data</Switch.Description></Switch>
//
// Children are the label, inside the clickable <label>; `Switch.Description`
// and `Switch.Error` children are lifted out beside it. With no children, give
// the root an `aria-label`. `ref` on the root reaches the native <input>.

import type { ReactNode, Ref } from 'react';
import { Switch as EngineSwitch } from '@heroui/react';
import { cn } from '../../utils/cn';
import { FieldContext, FieldDescription, FieldError, renderElement, renderRoot, splitChildren } from '../../internal/field';
import type { FieldState, RootContractProps } from '../../internal/field';

export interface SwitchProps extends RootContractProps<FieldState> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  /** Submitted with the form when on. */
  value?: string;
  /** Track size. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** Reaches the native <input type="checkbox" role="switch">. */
  ref?: Ref<HTMLInputElement>;
  children?: ReactNode;
}

const TRACK = { sm: 'h-4 w-7', md: 'h-6 w-11', lg: 'h-7 w-14' } as const;
const THUMB = {
  sm: 'size-3 group-data-selected:translate-x-3 rtl:group-data-selected:-translate-x-3',
  md: 'size-5 group-data-selected:translate-x-5 rtl:group-data-selected:-translate-x-5',
  lg: 'size-6 group-data-selected:translate-x-7 rtl:group-data-selected:-translate-x-7',
} as const;

function Root({
  as, unstyled = false, slots, slotProps, className, style,
  checked, defaultChecked, onCheckedChange, disabled = false, readOnly = false, invalid = false, required = false,
  size = 'md', ref, children, ...rest
}: SwitchProps) {
  const state: FieldState = { unstyled, disabled, readOnly, invalid, required };
  const [beside, label] = splitChildren(children, [FieldDescription, FieldError]);
  return (
    <EngineSwitch
      {...rest}
      isSelected={checked}
      defaultSelected={defaultChecked}
      onChange={onCheckedChange}
      isDisabled={disabled}
      isReadOnly={readOnly}
      isInvalid={invalid}
      isRequired={required}
      inputRef={ref}
      render={renderRoot({ as, slots, slotProps, className, style }, state, 'div', 'switch', 'flex flex-col gap-1 data-disabled:opacity-disabled')}
    >
      <FieldContext value={{ slot: 'switch', name: 'Switch', state }}>
        <EngineSwitch.Content
          render={renderElement({
            tag: 'label', slot: 'switch-label', unstyled,
            classes: 'group inline-flex cursor-pointer items-center gap-2 text-sm text-fg data-disabled:cursor-not-allowed',
          })}
        >
          <EngineSwitch.Control
            render={renderElement({
              tag: 'span', slot: 'switch-control', unstyled,
              classes: cn('inline-flex shrink-0 items-center rounded-full border-2 border-transparent bg-border-strong motion-safe:transition-colors duration-fast',
                'group-data-selected:bg-primary group-data-invalid:border-danger',
                'group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus',
                TRACK[size]),
              props: { 'data-size': size },
            })}
          >
            <EngineSwitch.Thumb
              render={renderElement({
                tag: 'span', slot: 'switch-thumb', unstyled,
                classes: cn('block rounded-full bg-field shadow-field motion-safe:transition-transform duration-fast', THUMB[size]),
              })}
            />
          </EngineSwitch.Control>
          {label}
        </EngineSwitch.Content>
        {beside}
      </FieldContext>
    </EngineSwitch>
  );
}

export const Switch = Object.assign(Root, {
  Description: FieldDescription,
  Error: FieldError,
});
