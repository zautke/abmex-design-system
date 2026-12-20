// Input — single-line text entry. One compound covers a plain input, an input
// with leading or trailing content, and a labelled input:
//
//   <Input aria-label="Search" />                                  plain input
//   <Input aria-label="Search"><Input.Group><Input.Prefix>{icon}</Input.Prefix>
//     <Input.Control /></Input.Group></Input>                      with an icon
//   <Input><Input.Label>Email</Input.Label><Input.Control />
//     <Input.Description>…</Input.Description>
//     <Input.Error>…</Input.Error></Input>                         labelled
//
// The root owns value and state; `ref` on the root reaches the native <input>.

import { createContext, useContext } from 'react';
import type { ComponentPropsWithRef, ElementType, Ref } from 'react';
import { Input as EngineInput, InputGroup as EngineGroup } from '@heroui/react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../primitives/foundation/contract';
import {
  FIELD_BOX, FOCUS_RING, FieldDescription, FieldError, TextControlContext, TextFieldRoot, renderElement, useField, useUnstyled,
} from '../../internal/field';
import type { PartProps, TextFieldOwnProps } from '../../internal/field';
import { Label } from '../Label';

const GroupedContext = createContext(false);

export interface InputProps extends TextFieldOwnProps {
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';
  /** Reaches the native <input>. */
  ref?: Ref<HTMLInputElement>;
}

function Root({ ref, ...props }: InputProps) {
  return <TextFieldRoot {...props} slot="input" rootName="Input" control={<Control />} controlRef={ref as Ref<HTMLInputElement | HTMLTextAreaElement>} />;
}

export interface InputControlProps extends PartProps, Omit<ComponentPropsWithRef<'input'>, 'className' | 'style' | 'value' | 'defaultValue' | 'onChange'> {}

/** The native <input>. */
function Control({ as, unstyled, className, style, ref, ...rest }: InputControlProps) {
  const field = useField('Input.Control', '<Input>');
  const text = useContext(TextControlContext);
  const grouped = useContext(GroupedContext);
  const Engine: ElementType = grouped ? EngineGroup.Input : EngineInput;
  return (
    <Engine
      placeholder={text.placeholder}
      {...rest}
      render={renderElement({
        tag: 'input', slot: `${field.slot}-control`, unstyled: useUnstyled(unstyled), as,
        classes: grouped
          ? 'h-10 min-w-0 flex-1 bg-transparent px-3 text-sm text-fg outline-none placeholder:text-fg-muted'
          : cn('h-10 w-full px-3 text-sm placeholder:text-fg-muted', FIELD_BOX, FOCUS_RING),
        props: { className, style, ref: composeRefs(text.controlRef as Ref<HTMLInputElement>, ref) },
      })}
    />
  );
}

export interface InputGroupProps extends PartProps, Omit<ComponentPropsWithRef<'div'>, 'className' | 'style'> {}

/** Frame that holds the control with a prefix and a suffix. */
function Group({ as, unstyled, className, style, ref, children, ...rest }: InputGroupProps) {
  const field = useField('Input.Group', '<Input>');
  return (
    <EngineGroup
      render={renderElement({
        tag: 'div', slot: `${field.slot}-group`, unstyled: useUnstyled(unstyled), as,
        classes: cn('flex w-full items-center', FIELD_BOX, 'data-focus-within:outline-2 data-focus-within:outline-offset-2 data-focus-within:outline-focus'),
        props: { ...rest, className, style, ref },
      })}
    >
      <GroupedContext value>{children}</GroupedContext>
    </EngineGroup>
  );
}

export interface InputAffixProps extends PartProps, Omit<ComponentPropsWithRef<'span'>, 'className' | 'style'> {}

function affix(part: 'prefix' | 'suffix', name: string, classes: string) {
  return function Affix({ as: As = 'span', unstyled, className, ...rest }: InputAffixProps) {
    const field = useField(name, '<Input>');
    const bare = useUnstyled(unstyled);
    return <As {...rest} data-slot={`${field.slot}-${part}`} className={cn(!bare && classes, className)} />;
  };
}

/** Leading content, such as an icon. Decorative unless it holds a control. */
const Prefix = affix('prefix', 'Input.Prefix', 'flex shrink-0 items-center ps-3 text-fg-muted');
/** Trailing content, such as an icon or a button. */
const Suffix = affix('suffix', 'Input.Suffix', 'flex shrink-0 items-center pe-3 text-fg-muted');

export const Input = Object.assign(Root, {
  Label,
  Control,
  Group,
  Prefix,
  Suffix,
  Description: FieldDescription,
  Error: FieldError,
});
