// Internal plumbing shared by the form controls (Input, Textarea, Select,
// Checkbox, Switch, RadioGroup, Slider). NOT part of the @abmex/ui public API.
//
// The engine (HeroUI v3 over React Aria Components) renders every element.
// React Aria's `render` prop hands us the element's final props, so the Base
// Component Contract (`as`, `unstyled`, `slots.root`, `slotProps.root`) is
// applied there: engine props (ids, aria-*, handlers, ref, inline style) always
// pass through, engine classes are dropped when `unstyled`, and the system's
// `data-slot` replaces the engine's.

import { Children, createContext, createElement, isValidElement, useContext } from 'react';
import type { ComponentPropsWithRef, CSSProperties, ElementType, ReactElement, ReactNode, Ref } from 'react';
import { Description as EngineDescription, FieldError as EngineFieldError, TextField as EngineTextField } from '@heroui/react';
import { cn } from '../utils/cn';
import { mergePartProps, resolveState } from '../primitives/foundation/contract';
import type { PropBag, StateValue } from '../primitives/foundation/contract';

/** State every form root exposes to `slotProps.root` callbacks. */
export interface FieldState {
  unstyled: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  required: boolean;
}

/** The Base Component Contract on a root whose element is `E`. */
export interface RootContractProps<S, E extends ElementType = 'div'> {
  /** Element the root renders. Keep it the same kind of element (a container for a container). */
  as?: ElementType;
  /** Drop every default class, the engine's and the system's. Parts inherit it. */
  unstyled?: boolean;
  /** Replacement component for the root; it receives the element props and `as`, and must forward `ref`. */
  slots?: { root?: ElementType };
  /** Extra props for the root element, or a function of the root's state. `ref` here reaches the root element. */
  slotProps?: { root?: StateValue<Partial<ComponentPropsWithRef<E>>, S> };
  className?: string;
  style?: CSSProperties;
}

/** What every part accepts. */
export interface PartProps {
  as?: ElementType;
  /** Overrides the root's `unstyled` for this part. */
  unstyled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface FieldContextValue {
  /** `data-slot` prefix of the root, such as `input`. */
  slot: string;
  /** Root name for error messages, such as `Input`. */
  name: string;
  state: FieldState;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

/** Thrown when a part is rendered outside its root (CF-15). Same shape as the spec prototype's error. */
export class OrphanPartError extends Error {
  readonly code = 'ABMEX_ORPHAN_PART';
  constructor(part: string, root: string) {
    super(`${part} must be rendered inside ${root} (ABMEX_ORPHAN_PART)`);
    this.name = 'OrphanPartError';
  }
}

/** The enclosing form root, or a named error when a part is used outside one. */
export function useField(part: string, root = 'a form control'): FieldContextValue {
  const field = useContext(FieldContext);
  if (!field) throw new OrphanPartError(part, root);
  return field;
}

/** The part's own `unstyled`, else the enclosing root's. */
export function useUnstyled(own: boolean | undefined): boolean {
  const field = useContext(FieldContext);
  return own ?? field?.state.unstyled ?? false;
}

interface RenderOptions {
  /** Element the engine would render. */
  tag: ElementType;
  slot: string;
  /** System classes, applied unless unstyled. */
  classes?: string;
  unstyled: boolean;
  as?: ElementType;
  replace?: ElementType;
  /** Consumer layer, merged last. */
  props?: PropBag;
}

/** Builds the React Aria `render` function for one element. */
export function renderElement(o: RenderOptions) {
  return (engine: object): ReactElement => {
    const { className, ...rest } = engine as PropBag;
    const props = mergePartProps(
      rest,
      { 'data-slot': o.slot, className: o.unstyled ? undefined : cn(className as string | undefined, o.classes) },
      o.props,
    );
    const target = o.as ?? o.tag;
    if (o.replace) props.as = target;
    return createElement(o.replace ?? target, props);
  };
}

/** `data-*` mirrors of a field's states, for CSS. */
export function stateAttributes(state: FieldState): PropBag {
  return {
    'data-disabled': state.disabled || undefined,
    'data-readonly': state.readOnly || undefined,
    'data-invalid': state.invalid || undefined,
    'data-required': state.required || undefined,
  };
}

/** The React Aria `render` function for a form root. */
export function renderRoot<S extends FieldState>(
  contract: RootContractProps<S, ElementType>,
  state: S,
  tag: ElementType,
  slot: string,
  classes: string,
) {
  return renderElement({
    tag, slot, classes, unstyled: state.unstyled, as: contract.as, replace: contract.slots?.root,
    props: mergePartProps(
      stateAttributes(state),
      resolveState(contract.slotProps?.root as StateValue<PropBag, S> | undefined, state),
      { className: contract.className, style: contract.style },
    ),
  });
}

/** Splits children into those whose element type is in `types` and the rest. */
export function splitChildren(children: ReactNode, types: ReadonlyArray<unknown>): [ReactNode[], ReactNode[]] {
  const picked: ReactNode[] = [];
  const rest: ReactNode[] = [];
  for (const child of Children.toArray(children)) {
    (isValidElement(child) && types.includes(child.type) ? picked : rest).push(child);
  }
  return [picked, rest];
}

// ── Description and error parts ────────────────────────────────────────────
// Every root exposes them as its own parts (`Input.Description`,
// `Checkbox.Error`, …); the engine wires them to the control with
// `aria-describedby`.

export interface FieldTextProps extends PartProps, Omit<ComponentPropsWithRef<'span'>, 'children' | 'className' | 'style'> {
  children?: ReactNode;
}

/** Help text for the control. Announced with the control's name. */
export function FieldDescription({ as, unstyled, className, style, ref, children, ...rest }: FieldTextProps) {
  const field = useField('Description');
  return (
    <EngineDescription
      render={renderElement({
        tag: 'span', slot: `${field.slot}-description`, unstyled: useUnstyled(unstyled), as,
        classes: 'block text-sm text-fg-muted',
        props: { ...rest, className, style, ref },
      })}
    >
      {children}
    </EngineDescription>
  );
}

/**
 * Error text. Renders only while the root is `invalid`, and replaces the
 * description in what assistive technology reads.
 */
export function FieldError({ as, unstyled, className, style, ref, children, ...rest }: FieldTextProps) {
  const field = useField('Error');
  return (
    <EngineFieldError
      render={renderElement({
        tag: 'span', slot: `${field.slot}-error`, unstyled: useUnstyled(unstyled), as,
        classes: 'block text-sm text-danger',
        props: { ...rest, className, style, ref },
      })}
    >
      {children}
    </EngineFieldError>
  );
}

// ── Text field root, shared by Input and Textarea ──────────────────────────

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

/** Classes of a bordered text control. */
export const FIELD_BOX =
  'rounded-field border border-border bg-field text-fg shadow-field motion-safe:transition-colors duration-fast data-hovered:border-border-strong data-invalid:border-danger data-disabled:cursor-not-allowed';
/** Visible focus ring on keyboard focus. */
export const FOCUS_RING = 'outline-none data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus';
/** Root classes of a field: label, control, description and error stacked. */
export const FIELD_ROOT = 'flex w-full flex-col gap-1.5 data-disabled:opacity-disabled';

export function TextFieldRoot({
  slot, name: rootName, control, controlRef, rows, type,
  as, unstyled = false, slots, slotProps, className, style,
  value, defaultValue, onValueChange, disabled = false, readOnly = false, invalid = false, required = false,
  placeholder, children, ...rest
}: TextFieldOwnProps & {
  slot: string; name: string; control: ReactNode; controlRef?: Ref<HTMLInputElement | HTMLTextAreaElement>; rows?: number; type?: string;
}) {
  const state: FieldState = { unstyled, disabled, readOnly, invalid, required };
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
      render={renderRoot({ as, slots, slotProps, className, style }, state, 'div', slot, FIELD_ROOT)}
    >
      <FieldContext value={{ slot, name: rootName, state }}>
        <TextControlContext value={{ controlRef, placeholder, rows }}>
          {children ?? control}
        </TextControlContext>
      </FieldContext>
    </EngineTextField>
  );
}
