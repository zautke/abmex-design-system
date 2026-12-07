// RadioGroup — one choice from a short visible list.
//
//   <RadioGroup defaultValue="day">
//     <RadioGroup.Label>Plan</RadioGroup.Label>
//     <RadioGroup.Item value="day">Daily</RadioGroup.Item>
//     <RadioGroup.Item value="week">Weekly</RadioGroup.Item>
//   </RadioGroup>
//
// Arrow keys move the selection; Tab enters and leaves the group at the
// selected item. `ref` on the root reaches the group element (there is no
// single native control); `ref` on an item reaches its native <input>.

import type { ComponentPropsWithRef, ReactNode, Ref } from 'react';
import { Radio as EngineRadio, RadioGroup as EngineRadioGroup } from '@heroui/react';
import { cn } from '../../utils/cn';
import { FieldContext, FieldDescription, FieldError, renderElement, renderRoot, splitChildren, useField, useUnstyled } from '../../internal/field';
import type { FieldState, PartProps, RootContractProps } from '../../internal/field';
import { Label } from '../Label';

export interface RadioGroupProps extends RootContractProps<FieldState> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  /** Default `vertical`. Arrow keys follow it. */
  orientation?: 'horizontal' | 'vertical';
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

function Root({
  as, unstyled = false, slots, slotProps, className, style,
  value, defaultValue, onValueChange, disabled = false, readOnly = false, invalid = false, required = false,
  orientation = 'vertical', ref, children, ...rest
}: RadioGroupProps) {
  const state: FieldState = { unstyled, disabled, readOnly, invalid, required };
  return (
    <EngineRadioGroup
      {...rest}
      value={value}
      defaultValue={defaultValue}
      onChange={onValueChange}
      isDisabled={disabled}
      isReadOnly={readOnly}
      isInvalid={invalid}
      isRequired={required}
      orientation={orientation}
      ref={ref}
      render={renderRoot(
        { as, slots, slotProps, className, style }, state, 'div', 'radio-group',
        cn('flex gap-2 data-disabled:opacity-disabled', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap items-center'),
      )}
    >
      <FieldContext value={{ slot: 'radio-group', name: 'RadioGroup', state }}>{children}</FieldContext>
    </EngineRadioGroup>
  );
}

export interface RadioGroupItemProps extends PartProps, Omit<ComponentPropsWithRef<'div'>, 'className' | 'style' | 'children' | 'ref'> {
  value: string;
  disabled?: boolean;
  /** Reaches the item's native <input type="radio">. */
  ref?: Ref<HTMLInputElement>;
  /** The item's label. `RadioGroup.Description` children are lifted out beside it. */
  children?: ReactNode;
}

/** One option. */
function Item({ as, unstyled, className, style, value, disabled, ref, children, ...rest }: RadioGroupItemProps) {
  useField('RadioGroup.Item', '<RadioGroup>');
  const plain = useUnstyled(unstyled);
  const [beside, label] = splitChildren(children, [FieldDescription]);
  return (
    <EngineRadio
      value={value}
      isDisabled={disabled}
      inputRef={ref}
      render={renderElement({ tag: 'div', slot: 'radio-group-item', unstyled: plain, as, classes: 'flex flex-col gap-0.5', props: { ...rest, className, style } })}
    >
      <EngineRadio.Content
        render={renderElement({
          tag: 'label', slot: 'radio-group-item-label', unstyled: plain,
          classes: 'group inline-flex cursor-pointer items-center gap-2 text-sm text-fg data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
        })}
      >
        <EngineRadio.Control
          render={renderElement({
            tag: 'span', slot: 'radio-group-item-control', unstyled: plain,
            classes: cn('inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-border-strong bg-field',
              'group-data-selected:border-primary group-data-invalid:border-danger',
              'group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus'),
          })}
        >
          <EngineRadio.Indicator
            render={renderElement({
              tag: 'span', slot: 'radio-group-item-indicator', unstyled: plain,
              classes: 'size-2 scale-0 rounded-full bg-primary motion-safe:transition-transform duration-fast group-data-selected:scale-100',
            })}
          />
        </EngineRadio.Control>
        {label}
      </EngineRadio.Content>
      {beside}
    </EngineRadio>
  );
}

export const RadioGroup = Object.assign(Root, {
  Label,
  Item,
  Description: FieldDescription,
  Error: FieldError,
});
