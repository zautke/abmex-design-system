// Input — single-line text entry. One compound covers the donor's Input,
// IconInput and LabeledInput:
//
//   <Input aria-label="Search" />                                  plain input
//   <Input><Input.Group><Input.Prefix>{icon}</Input.Prefix>
//     <Input.Control /></Input.Group></Input>                      icon input
//   <Input><Input.Label>Email</Input.Label><Input.Control />
//     <Input.Description>…</Input.Description>
//     <Input.Error>…</Input.Error></Input>                         labelled input
//
// The root owns value and state; `ref` on the root reaches the native <input>.

import { createContext, useContext } from 'react';
import type { ComponentPropsWithRef, ElementType, ReactNode, Ref } from 'react';
import { Input as EngineInput, InputGroup as EngineGroup, TextField as EngineTextField } from '@heroui/react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../primitives/foundation/contract';
import { FieldContext, renderElement, renderRoot, useField, useUnstyled } from './part';
import type { FieldContextValue, FieldState, PartProps, RootContractProps } from './part';
import { FieldDescription, FieldError } from './Field';
import { Label } from './Label';

export interface TextFieldOwnProps extends RootContractProps<FieldState> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** Parts. Omitted: the bare control. */
  children?: ReactNode;
}

interface TextControlContextValue {
  controlRef?: Ref<HTMLInputElement | HTMLTextAreaElement>;
  placeholder?: string;
  rows?: number;
}

export const TextControlContext = createContext<TextControlContextValue>({});

/** Root shared by Input and Textarea. */
export function TextFieldRoot({
  slot, name: rootName, control, controlRef, rows, type,
  as, unstyled = false, slots, slotProps, className, style,
  value, defaultValue, onValueChange, disabled = false, readOnly = false, invalid = false, required = false,
  placeholder, children, ...rest
}: TextFieldOwnProps & {
  slot: string; name: string; control: ReactNode; controlRef?: Ref<HTMLInputElement | HTMLTextAreaElement>; rows?: number; type?: string;
}) {
  const state: FieldState = { unstyled, disabled, readOnly, invalid, required };
  const field: FieldContextValue = { slot, name: rootName, state };
  return (
    <EngineTextField
      {...rest}
      type={type}
      value={value}
      defaultValue={defaultValue}
      onChange={onValueChange}
      isDisabled={disabled}
      isReadOnly={readOnly}
      isInvalid={invalid}
      isRequired={required}
      render={renderRoot({ as, slots, slotProps, className, style }, state, 'div', slot, 'flex w-full flex-col gap-1.5 data-disabled:opacity-50')}
    >
      <FieldContext value={field}>
        <TextControlContext value={{ controlRef, placeholder, rows }}>
          {children ?? control}
        </TextControlContext>
      </FieldContext>
    </EngineTextField>
  );
}

/** Classes of a bordered text control; shared with Textarea. */
export const FIELD_BOX =
  'rounded-base border border-border bg-field text-fg shadow-field motion-safe:transition-colors data-hovered:border-border-strong data-invalid:border-danger data-disabled:cursor-not-allowed';
const FOCUS = 'outline-none data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus';

const GroupedContext = createContext(false);

export interface InputProps extends TextFieldOwnProps {
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';
  /** Reaches the native <input>. */
  ref?: Ref<HTMLInputElement>;
}

function Root({ ref, ...props }: InputProps) {
  return <TextFieldRoot {...props} slot="input" name="Input" control={<Control />} controlRef={ref as Ref<HTMLInputElement | HTMLTextAreaElement>} />;
}

export interface InputControlProps extends PartProps, Omit<ComponentPropsWithRef<'input'>, 'className' | 'style' | 'value' | 'defaultValue' | 'onChange'> {}

/** The native <input>. */
function Control({ as, unstyled, className, style, ref, ...rest }: InputControlProps) {
  const field = useField('Input.Control');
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
          : cn('h-10 w-full px-3 text-sm placeholder:text-fg-muted', FIELD_BOX, FOCUS),
        props: { className, style, ref: composeRefs(text.controlRef as Ref<HTMLInputElement>, ref) },
      })}
    />
  );
}

export interface InputGroupProps extends PartProps, Omit<ComponentPropsWithRef<'div'>, 'className' | 'style'> {}

/** Frame that holds the control with a prefix and a suffix. */
function Group({ as, unstyled, className, style, ref, children, ...rest }: InputGroupProps) {
  const field = useField('Input.Group');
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
    const field = useField(name);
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
