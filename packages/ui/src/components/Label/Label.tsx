// Label — names a control. Standalone it is a native <label> (use `htmlFor`).
// Inside a form root (as `Input.Label`, `Select.Label`, …) the engine
// associates it with the control and it mirrors the root's states.

import { useContext } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Label as EngineLabel } from '@heroui/react';
import { cn } from '../../utils/cn';
import { mergePartProps, resolveState } from '../../primitives/foundation/contract';
import type { PropBag, StateValue } from '../../primitives/foundation/contract';
import { FieldContext, renderElement, stateAttributes } from '../../internal/field';
import type { RootContractProps } from '../../internal/field';

export interface LabelState {
  unstyled: boolean;
  size: 'sm' | 'md' | 'lg';
  variant: 'default' | 'error';
}

export interface LabelProps
  extends RootContractProps<LabelState, 'label'>,
    Omit<ComponentPropsWithRef<'label'>, 'className' | 'style' | 'children'> {
  /** Text size. Default `md`. */
  size?: LabelState['size'];
  /** `error` colours the label as invalid. Inside a form root an `invalid` root does this on its own. */
  variant?: LabelState['variant'];
  children?: ReactNode;
}

const SIZE = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' } as const;

export function Label({
  as, unstyled, slots, slotProps, className, style, size = 'md', variant = 'default', children, ...rest
}: LabelProps) {
  const field = useContext(FieldContext);
  const state: LabelState = { unstyled: unstyled ?? field?.state.unstyled ?? false, size, variant };
  const fieldState = field?.state;
  return (
    <EngineLabel
      isRequired={fieldState?.required}
      isInvalid={fieldState?.invalid}
      isDisabled={fieldState?.disabled}
      render={renderElement({
        tag: 'label', slot: field ? `${field.slot}-label` : 'label', unstyled: state.unstyled, as, replace: slots?.root,
        classes: cn('font-medium leading-none text-fg data-invalid:text-danger', SIZE[size], variant === 'error' && 'text-danger'),
        props: mergePartProps(
          fieldState ? stateAttributes(fieldState) : undefined,
          { 'data-size': size, 'data-variant': variant, 'data-invalid': variant === 'error' || undefined },
          rest as PropBag,
          resolveState(slotProps?.root as StateValue<PropBag, LabelState> | undefined, state),
          { className, style },
        ),
      })}
    >
      {children}
    </EngineLabel>
  );
}
