// Checkbox — a two-state (or indeterminate) choice.
//
//   <Checkbox defaultChecked>Accept terms</Checkbox>
//   <Checkbox invalid>Accept terms<Checkbox.Error>Required</Checkbox.Error></Checkbox>
//
// Children are the label, inside the clickable <label>; `Checkbox.Description`
// and `Checkbox.Error` children are lifted out beside it. With no children,
// give the root an `aria-label`. `ref` on the root reaches the native <input>.

import type { ReactNode, Ref } from 'react';
import { Checkbox as EngineCheckbox } from '@heroui/react';
import { cn } from '../../utils/cn';
import { FieldContext, FieldDescription, FieldError, renderElement, renderRoot, splitChildren } from '../../internal/field';
import type { FieldState, RootContractProps } from '../../internal/field';

export interface CheckboxProps extends RootContractProps<FieldState> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Shows a dash instead of a check; announced as mixed. */
  indeterminate?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  /** Submitted with the form when checked. */
  value?: string;
  /** Box size. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** Reaches the native <input type="checkbox">. */
  ref?: Ref<HTMLInputElement>;
  children?: ReactNode;
}

const BOX = { sm: 'size-3.5', md: 'size-4', lg: 'size-5' } as const;

function Root({
  as, unstyled = false, slots, slotProps, className, style,
  checked, defaultChecked, onCheckedChange, indeterminate, disabled = false, readOnly = false, invalid = false, required = false,
  size = 'md', ref, children, ...rest
}: CheckboxProps) {
  const state: FieldState = { unstyled, disabled, readOnly, invalid, required };
  const [beside, label] = splitChildren(children, [FieldDescription, FieldError]);
  const plain = unstyled;
  return (
    <EngineCheckbox
      {...rest}
      isSelected={checked}
      defaultSelected={defaultChecked}
      onChange={onCheckedChange}
      isIndeterminate={indeterminate}
      isDisabled={disabled}
      isReadOnly={readOnly}
      isInvalid={invalid}
      isRequired={required}
      inputRef={ref}
      render={renderRoot({ as, slots, slotProps, className, style }, state, 'div', 'checkbox', 'flex flex-col gap-1 data-disabled:opacity-disabled')}
    >
      <FieldContext value={{ slot: 'checkbox', name: 'Checkbox', state }}>
        <EngineCheckbox.Content
          render={renderElement({
            tag: 'label', slot: 'checkbox-label', unstyled: plain,
            classes: 'group inline-flex cursor-pointer items-center gap-2 text-sm text-fg data-disabled:cursor-not-allowed',
          })}
        >
          <EngineCheckbox.Control
            render={renderElement({
              tag: 'span', slot: 'checkbox-control', unstyled: plain,
              classes: cn('inline-flex shrink-0 items-center justify-center rounded-sm border border-border-strong bg-field text-primary-fg motion-safe:transition-colors duration-fast',
                'group-data-selected:border-primary group-data-selected:bg-primary group-data-indeterminate:border-primary group-data-indeterminate:bg-primary',
                'group-data-invalid:border-danger group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus',
                BOX[size]),
              props: { 'data-size': size },
            })}
          >
            <EngineCheckbox.Indicator
              render={renderElement({ tag: 'span', slot: 'checkbox-indicator', unstyled: plain, classes: 'flex size-full items-center justify-center p-px' })}
            />
          </EngineCheckbox.Control>
          {label}
        </EngineCheckbox.Content>
        {beside}
      </FieldContext>
    </EngineCheckbox>
  );
}

export const Checkbox = Object.assign(Root, {
  Description: FieldDescription,
  Error: FieldError,
});
