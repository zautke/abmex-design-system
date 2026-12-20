// Select — one choice from a list that opens on demand.
//
//   <Select aria-label="Fruit" defaultValue="apple">
//     <Select.Item value="apple">Apple</Select.Item>
//     <Select.Item value="pear">Pear</Select.Item>
//   </Select>
//
// `Select.Item` children go into the list; every other child stays in the
// field (label, description, error). A trigger with the current value and a
// chevron is rendered unless a `Select.Trigger` child is given. The trigger
// opens the list on Enter, Space, Arrow Up and Arrow Down; type-ahead selects
// while it is closed. `ref` on the root reaches the trigger <button>.

import { cloneElement, isValidElement, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode, Ref } from 'react';
import { ListBox as EngineListBox, Select as EngineSelect } from '@heroui/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../primitives/foundation/contract';
import { FIELD_BOX, FIELD_ROOT, FOCUS_RING, FieldContext, FieldDescription, FieldError, renderElement, renderRoot, splitChildren, useField, useUnstyled } from '../../internal/field';
import type { FieldState, PartProps, RootContractProps } from '../../internal/field';
import { Label } from '../Label';

export interface SelectProps extends RootContractProps<FieldState> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shown while nothing is selected. */
  placeholder?: string;
  disabled?: boolean;
  /** Focusable and readable, but the list does not open and the value does not change. */
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** Reaches the trigger <button>. */
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

function Root({
  as, unstyled = false, slots, slotProps, className, style,
  value, defaultValue = null, onValueChange, open, defaultOpen, onOpenChange, placeholder,
  disabled = false, readOnly = false, invalid = false, required = false, ref, children, ...rest
}: SelectProps) {
  const state: FieldState = { unstyled, disabled, readOnly, invalid, required };
  // The engine has no read-only select, so the value is always passed controlled.
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value === undefined ? inner : value;
  const [items, fieldChildren] = splitChildren(children, [Item]);
  const [trigger, withoutTrigger] = splitChildren(fieldChildren, [Trigger]);
  const [labels, others] = splitChildren(withoutTrigger, [Label]);
  return (
    <EngineSelect
      {...rest}
      value={selected}
      onChange={next => {
        if (readOnly) return;
        const key = next == null ? null : String(next);
        if (value === undefined) setInner(key);
        onValueChange?.(key);
      }}
      isOpen={readOnly ? false : open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      placeholder={placeholder}
      isDisabled={disabled}
      isInvalid={invalid}
      isRequired={required}
      render={renderRoot({ as, slots, slotProps, className, style }, state, 'div', 'select', FIELD_ROOT)}
    >
      <FieldContext value={{ slot: 'select', name: 'Select', state }}>
        {labels}
        {trigger.length
          ? trigger.map(part => isValidElement<SelectTriggerProps>(part) ? cloneElement(part, { ref: composeRefs(ref, part.props.ref) }) : part)
          : <Trigger ref={ref} />}
        {others}
        <EngineSelect.Popover
          render={renderElement({
            tag: 'div', slot: 'select-popover', unstyled,
            props: { style: { minWidth: 'var(--trigger-width)' } },
            classes: 'z-layer-dropdown overflow-auto rounded-field border border-border bg-overlay p-1 text-fg shadow-overlay',
          })}
        >
          <EngineListBox render={renderElement({ tag: 'div', slot: 'select-list', unstyled, classes: 'outline-none' })}>
            {items}
          </EngineListBox>
        </EngineSelect.Popover>
      </FieldContext>
    </EngineSelect>
  );
}

export interface SelectTriggerProps extends PartProps, Omit<ComponentPropsWithRef<'button'>, 'className' | 'style'> {
  /** Defaults to the selected item's text (or the placeholder) and a chevron. */
  children?: ReactNode;
}

/** The button that shows the value and opens the list. */
function Trigger({ as, unstyled, className, style, ref, children, ...rest }: SelectTriggerProps) {
  useField('Select.Trigger', '<Select>');
  const plain = useUnstyled(unstyled);
  return (
    <EngineSelect.Trigger
      render={renderElement({
        tag: 'button', slot: 'select-trigger', unstyled: plain, as,
        classes: cn('flex h-10 w-full items-center justify-between gap-2 px-3 text-start text-sm', FIELD_BOX, FOCUS_RING),
        props: { ...rest, className, style, ref },
      })}
    >
      {children ?? (
        <>
          <EngineSelect.Value
            render={renderElement({ tag: 'span', slot: 'select-value', unstyled: plain, classes: 'truncate data-placeholder:text-fg-muted' })}
          />
          <ChevronDown aria-hidden="true" data-slot="select-indicator" className={plain ? undefined : 'size-4 shrink-0 text-fg-muted'} />
        </>
      )}
    </EngineSelect.Trigger>
  );
}

export interface SelectItemProps extends PartProps, Omit<ComponentPropsWithRef<'div'>, 'className' | 'style' | 'id'> {
  /** The value this item selects. */
  value: string;
  disabled?: boolean;
  /** Text for type-ahead and the trigger; needed when `children` is not a string. */
  textValue?: string;
  children?: ReactNode;
}

/** One option in the list. */
function Item({ as, unstyled, className, style, value, disabled, textValue, children, ...rest }: SelectItemProps) {
  const plain = useUnstyled(unstyled);
  return (
    <EngineListBox.Item
      id={value}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      isDisabled={disabled}
      render={renderElement({
        tag: 'div', slot: 'select-item', unstyled: plain, as,
        classes: cn('flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm text-fg outline-none',
          'data-focused:bg-surface-2 data-selected:font-medium data-selected:text-primary data-disabled:text-fg-disabled'),
        props: { ...rest, className, style },
      })}
    >
      {children}
    </EngineListBox.Item>
  );
}

export const Select = Object.assign(Root, {
  Label,
  Trigger,
  Item,
  Description: FieldDescription,
  Error: FieldError,
});
