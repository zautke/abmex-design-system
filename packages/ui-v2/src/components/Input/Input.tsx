// Input: an atom on RAC Input. Field patterns (TextField, SearchField,
// NumberField, ComboBox) give it its value, ids and ARIA through InputContext;
// this Input consumes that context because it wraps RAC's.
import type { Ref } from 'react';
import { Input as RACInput, type InputProps as RACInputProps, type InputRenderProps } from 'react-aria-components/Input';
import { tv } from 'tailwind-variants';
import { composeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Input's look as a recipe (OD-1); TextArea extends it. */
export const inputVariants = tv({
  base: [
    'h-8 w-full min-w-0 rounded-field border border-border bg-surface px-2 text-sm text-fg',
    'placeholder:text-fg-muted transition-colors duration-fast',
    'hover:not-invalid:border-border-strong focus:not-hover:not-invalid:border-focus invalid:border-danger disabled:opacity-disabled',
  ],
});

export type InputOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Input?: InputOwnProps }
}

export interface InputProps extends RACInputProps, InputOwnProps {
  /**
   * Classes added after the identity class `abmex-Input` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Input'
   */
  className?: RACInputProps['className'];
  ref?: Ref<HTMLInputElement>;
}

export function Input(input: InputProps) {
  const { unstyled, className, ...props } = useDefaults('Input', input);
  return <RACInput data-slot="input" {...props} className={composeClassName<InputRenderProps>(className, unstyled, 'abmex-Input', () => inputVariants())} />;
}
