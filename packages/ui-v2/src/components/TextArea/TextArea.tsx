// TextArea: an atom on RAC TextArea, the multi-line input RAC's TextField uses.
// It consumes RAC's TextAreaContext because it wraps RAC's TextArea.
import type { Ref } from 'react';
import type { InputRenderProps } from 'react-aria-components/Input';
import { TextArea as RACTextArea, type TextAreaProps as RACTextAreaProps } from 'react-aria-components/TextArea';
import { tv } from 'tailwind-variants';
import { composeClassName, useDefaults, type StyleContract } from '../../contract/contract';
import { inputVariants } from '../Input/Input';

/** TextArea's look as a recipe (OD-1): Input's, grown to several lines. */
export const textAreaVariants = tv({ extend: inputVariants, base: 'h-auto min-h-20 py-2 resize-y' });

export type TextAreaOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { TextArea?: TextAreaOwnProps }
}

export interface TextAreaProps extends RACTextAreaProps, TextAreaOwnProps {
  /**
   * Classes added after the identity class `abmex-TextArea` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-TextArea'
   */
  className?: RACTextAreaProps['className'];
  ref?: Ref<HTMLTextAreaElement>;
}

export function TextArea(input: TextAreaProps) {
  const { unstyled, className, ...props } = useDefaults('TextArea', input);
  return (
    <RACTextArea
      data-slot="text-area"
      {...props}
      className={composeClassName<InputRenderProps>(className, unstyled, 'abmex-TextArea', () => textAreaVariants())}
    />
  );
}
