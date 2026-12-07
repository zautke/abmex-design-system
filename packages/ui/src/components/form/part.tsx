// Internal plumbing shared by the form family. Not exported from the package.
//
// The engine (HeroUI v3 over React Aria Components) renders every element.
// React Aria's `render` prop hands us the element's final props, so the Base
// Component Contract (`as`, `unstyled`, `slots.root`, `slotProps.root`) is
// applied there: engine props (ids, aria-*, handlers, ref, inline style) always
// pass through, engine classes are dropped when `unstyled`, and the system's
// `data-slot` replaces the engine's.

import { Children, createContext, createElement, isValidElement, useContext } from 'react';
import type { ComponentPropsWithRef, CSSProperties, ElementType, ReactElement, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { mergePartProps, resolveState } from '../../primitives/foundation/contract';
import type { PropBag, StateValue } from '../../primitives/foundation/contract';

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

/** The enclosing form root, or a named error when a part is used outside one. */
export function useField(part: string): FieldContextValue {
  const field = useContext(FieldContext);
  if (!field) throw new Error(`<${part}> must be rendered inside its form root (Input, Textarea, Select, Checkbox, Switch, RadioGroup or Slider)`);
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
