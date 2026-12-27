// FieldError: an atom on RAC FieldError. Inside a field pattern RAC renders it
// only while the field is invalid and fills it with the validation messages.
import type { Ref } from 'react';
import { FieldError as RACFieldError, type FieldErrorProps as RACFieldErrorProps, type FieldErrorRenderProps } from 'react-aria-components/FieldError';
import { tv } from 'tailwind-variants';
import { composeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** FieldError's look as a recipe (OD-1). */
export const fieldErrorVariants = tv({ base: 'text-sm text-danger' });

export type FieldErrorOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { FieldError?: FieldErrorOwnProps }
}

export interface FieldErrorProps extends RACFieldErrorProps, FieldErrorOwnProps {
  /**
   * Classes added after the identity class `abmex-FieldError` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-FieldError'
   */
  className?: RACFieldErrorProps['className'];
  ref?: Ref<HTMLElement>;
}

export function FieldError(input: FieldErrorProps) {
  const { unstyled, className, ...props } = useDefaults('FieldError', input);
  return (
    <RACFieldError
      data-slot="field-error"
      {...props}
      className={composeClassName<FieldErrorRenderProps>(className, unstyled, 'abmex-FieldError', () => fieldErrorVariants())}
    />
  );
}
