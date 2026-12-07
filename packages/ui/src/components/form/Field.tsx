// Description and error text shared by every form root. Each root exposes them
// as its own parts (`Input.Description`, `Checkbox.Error`, …); the engine wires
// them to the control with `aria-describedby`.

import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Description as EngineDescription, FieldError as EngineFieldError } from '@heroui/react';
import { renderElement, useField, useUnstyled } from './part';
import type { PartProps } from './part';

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
