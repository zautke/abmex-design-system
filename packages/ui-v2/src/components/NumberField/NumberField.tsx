// NumberField: a compound on RAC NumberField. RAC's root owns parsing and
// formatting by locale, stepping, min/max, wheel and arrow keys, ids and
// validation; its children get them through LabelContext, GroupContext,
// InputContext, ButtonContext (slots "increment", "decrement"), TextContext
// slots and FieldErrorContext (CCC-7).
//
// Parts: Label, Group, Input, Increment and Decrement (Buttons in RAC's
// slots), Description, FieldError.
import type { ReactElement, Ref } from 'react';
import { NumberField as RACNumberField, type NumberFieldProps as RACNumberFieldProps, type NumberFieldRenderProps } from 'react-aria-components/NumberField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Group, type GroupProps } from '../Group/Group';
import { Input, type InputProps } from '../Input/Input';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** NumberField's look as a recipe, one function per part (OD-1). */
export const numberFieldVariants = tv({
  slots: {
    root: 'flex flex-col gap-1',
    label: '',
    group: 'w-full',
    input: 'border-0 bg-transparent data-focused:border-0',
    increment: 'rounded-none',
    decrement: 'rounded-none',
    description: 'text-sm',
    fieldError: '',
  },
});
const styles = numberFieldVariants();

export type NumberFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { NumberField?: NumberFieldOwnProps }
}

export interface NumberFieldProps extends RACNumberFieldProps, NumberFieldOwnProps {
  /**
   * Classes added after the identity class `abmex-NumberField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-NumberField'
   */
  className?: RACNumberFieldProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type NumberFieldLabelProps = LabelProps;
export type NumberFieldGroupProps = GroupProps;
export type NumberFieldInputProps = InputProps;
export type NumberFieldStepperProps = Omit<ButtonProps, 'slot'>;
export type NumberFieldDescriptionProps = Omit<TextProps, 'slot'>;
export type NumberFieldFieldErrorProps = FieldErrorProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('NumberField');

function Root(input: NumberFieldProps) {
  const { unstyled, className, ...props } = useDefaults('NumberField', input);
  return (
    <Scope value={{ unstyled }}>
      <RACNumberField data-slot="number-field" {...props} className={composeClassName<NumberFieldRenderProps>(className, unstyled, 'abmex-NumberField', () => styles.root())} />
    </Scope>
  );
}

const Stepper = (name: 'Increment' | 'Decrement') =>
  partOf<NumberFieldStepperProps>(usePart, 'NumberField', name, Button as (props: NumberFieldStepperProps) => ReactElement, {
    slot: name.toLowerCase(),
    preset: { variant: 'ghost', size: 'sm' },
    defaults: name === 'Increment' ? styles.increment() : styles.decrement(),
  });

/** `NumberField` (root) with `.Label`, `.Group`, `.Input`, `.Increment`, `.Decrement`, `.Description`, `.FieldError`. */
export const NumberField = Object.assign(Root, {
  Label: partOf<NumberFieldLabelProps>(usePart, 'NumberField', 'Label', Label),
  Group: partOf<NumberFieldGroupProps>(usePart, 'NumberField', 'Group', Group, { defaults: styles.group() }),
  Input: partOf<NumberFieldInputProps>(usePart, 'NumberField', 'Input', Input, { defaults: styles.input() }),
  Increment: Stepper('Increment'),
  Decrement: Stepper('Decrement'),
  Description: partOf<NumberFieldDescriptionProps>(usePart, 'NumberField', 'Description', Text as (props: NumberFieldDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  FieldError: partOf<NumberFieldFieldErrorProps>(usePart, 'NumberField', 'FieldError', FieldError),
});
