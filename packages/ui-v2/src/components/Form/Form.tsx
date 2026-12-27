// Form: an atom on RAC Form. RAC Form passes validationBehavior and server validationErrors to every field inside it through FormContext.
import type { Ref } from 'react';
import { Form as RACForm, type FormProps as RACFormProps } from 'react-aria-components/Form';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** Form's look as a recipe (OD-1). */
export const formVariants = tv({ base: "flex flex-col gap-4" });

export type FormOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Form?: FormOwnProps }
}

export interface FormProps extends RACFormProps, FormOwnProps {
  /**
   * Classes added after the identity class `abmex-Form` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Form'
   */
  className?: RACFormProps['className'];
  ref?: Ref<HTMLFormElement>;
}

export const Form = atomOf<FormProps, object>('Form', RACForm, (own) => formVariants(own), []);
