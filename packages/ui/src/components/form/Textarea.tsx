// Textarea — multi-line text entry. Same root and parts as Input, with a
// <textarea> control; `ref` on the root reaches the native <textarea>.

import { useContext } from 'react';
import type { ComponentPropsWithRef, Ref } from 'react';
import { TextArea as EngineTextArea } from '@heroui/react';
import { cn } from '../../utils/cn';
import { composeRefs } from '../../primitives/foundation/contract';
import { renderElement, useField, useUnstyled } from './part';
import type { PartProps } from './part';
import { FieldDescription, FieldError } from './Field';
import { FIELD_BOX, TextControlContext, TextFieldRoot } from './Input';
import type { TextFieldOwnProps } from './Input';
import { Label } from './Label';

export interface TextareaProps extends TextFieldOwnProps {
  /** Visible lines. Default 3. */
  rows?: number;
  /** Reaches the native <textarea>. */
  ref?: Ref<HTMLTextAreaElement>;
}

function Root({ ref, rows, ...props }: TextareaProps) {
  return <TextFieldRoot {...props} slot="textarea" name="Textarea" rows={rows} control={<Control />} controlRef={ref as Ref<HTMLInputElement | HTMLTextAreaElement>} />;
}

export interface TextareaControlProps extends PartProps, Omit<ComponentPropsWithRef<'textarea'>, 'className' | 'style' | 'value' | 'defaultValue' | 'onChange'> {}

/** The native <textarea>. */
function Control({ as, unstyled, className, style, ref, ...rest }: TextareaControlProps) {
  const field = useField('Textarea.Control');
  const text = useContext(TextControlContext);
  return (
    <EngineTextArea
      placeholder={text.placeholder}
      rows={text.rows ?? 3}
      {...rest}
      render={renderElement({
        tag: 'textarea', slot: `${field.slot}-control`, unstyled: useUnstyled(unstyled), as,
        classes: cn('min-h-20 w-full px-3 py-2 text-sm placeholder:text-fg-muted', FIELD_BOX,
          'outline-none data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus'),
        props: { className, style, ref: composeRefs(text.controlRef as Ref<HTMLTextAreaElement>, ref) },
      })}
    />
  );
}

export const Textarea = Object.assign(Root, {
  Label,
  Control,
  Description: FieldDescription,
  Error: FieldError,
});
