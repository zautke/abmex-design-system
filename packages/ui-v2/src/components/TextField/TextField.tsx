// TextField: a compound on RAC TextField. RAC's root owns the value,
// validation, ids and ARIA, and hands them to its children through
// LabelContext, InputContext, TextAreaContext, TextContext (slots
// "description" and "errorMessage") and FieldErrorContext. Every part is the
// ABMEX component that wraps the RAC consumer of one of those contexts (CCC-7).
//
// Parts: Label, Input or TextArea, Description (Text, slot "description"),
// FieldError.
import type { ReactElement, Ref } from 'react';
import { TextField as RACTextField, type TextFieldProps as RACTextFieldProps, type TextFieldRenderProps } from 'react-aria-components/TextField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Input, type InputProps } from '../Input/Input';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';
import { TextArea, type TextAreaProps } from '../TextArea/TextArea';

/** TextField's look as a recipe, one function per part (OD-1). */
export const textFieldVariants = tv({
  slots: { root: 'flex flex-col gap-1', label: '', input: '', textArea: '', description: 'text-sm', fieldError: '' },
});
const styles = textFieldVariants();

export type TextFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { TextField?: TextFieldOwnProps }
}

export interface TextFieldProps extends RACTextFieldProps, TextFieldOwnProps {
  /**
   * Classes added after the identity class `abmex-TextField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-TextField'
   */
  className?: RACTextFieldProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type TextFieldLabelProps = LabelProps;
export type TextFieldInputProps = InputProps;
export type TextFieldTextAreaProps = TextAreaProps;
export type TextFieldDescriptionProps = Omit<TextProps, 'slot'>;
export type TextFieldFieldErrorProps = FieldErrorProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('TextField');

function Root(input: TextFieldProps) {
  const { unstyled, className, ...props } = useDefaults('TextField', input);
  return (
    <Scope value={{ unstyled }}>
      <RACTextField
        data-slot="text-field"
        {...props}
        className={composeClassName<TextFieldRenderProps>(className, unstyled, 'abmex-TextField', () => styles.root())}
      />
    </Scope>
  );
}

const Part = <P extends { className?: unknown; unstyled?: boolean }>(name: string, Component: (props: P) => ReactElement, options?: Parameters<typeof partOf<P>>[4]) =>
  partOf<P>(usePart, 'TextField', name, Component, options);

/** `TextField` (root) with `.Label`, `.Input`, `.TextArea`, `.Description`, `.FieldError`. */
export const TextField = Object.assign(Root, {
  Label: Part<TextFieldLabelProps>('Label', Label),
  Input: Part<TextFieldInputProps>('Input', Input),
  TextArea: Part<TextFieldTextAreaProps>('TextArea', TextArea),
  Description: Part<TextFieldDescriptionProps>('Description', Text, { slot: 'description', preset: { tone: 'muted' }, defaults: styles.description() }),
  FieldError: Part<TextFieldFieldErrorProps>('FieldError', FieldError),
});
