// DateField: a compound on RAC DateField. RAC owns the date value, its
// segments and locale, keyboard editing, min/max and validation, and hands
// them to its children through LabelContext, DateInputContext, TextContext
// slots and FieldErrorContext (CCC-7).
//
// Parts: Label, Input (the ABMEX DateInput), Description, FieldError.
import type { ReactElement, Ref } from 'react';
import type { DateValue } from 'react-aria-components';
import { DateField as RACDateField, type DateFieldProps as RACDateFieldProps, type DateFieldRenderProps } from 'react-aria-components/DateField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { DateInput, type DateInputProps } from '../DateInput/DateInput';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** DateField's look as a recipe, one function per part (OD-1). TimeField and the pickers reuse it. */
export const dateFieldVariants = tv({ slots: { root: 'flex flex-col gap-1', description: 'text-sm' } });

export type DateFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { DateField?: DateFieldOwnProps }
}

export interface DateFieldProps<T extends DateValue = DateValue> extends RACDateFieldProps<T>, DateFieldOwnProps {
  /**
   * Classes added after the identity class `abmex-DateField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-DateField'
   */
  className?: RACDateFieldProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export type DateFieldLabelProps = LabelProps;
export type DateFieldInputProps = DateInputProps;
export type DateFieldDescriptionProps = Omit<TextProps, 'slot'>;
export type DateFieldFieldErrorProps = FieldErrorProps;

/** Label, Input, Description and FieldError parts, shared by the date and time fields and pickers. */
export function dateFieldParts(usePart: (part: string) => StyleContract, component: string) {
  return {
    Label: partOf<DateFieldLabelProps>(usePart, component, 'Label', Label),
    Description: partOf<DateFieldDescriptionProps>(usePart, component, 'Description', Text as (props: DateFieldDescriptionProps) => ReactElement, {
      slot: 'description',
      preset: { tone: 'muted' },
      defaults: dateFieldVariants().description(),
    }),
    FieldError: partOf<DateFieldFieldErrorProps>(usePart, component, 'FieldError', FieldError),
  };
}

const styles = dateFieldVariants();
const [Scope, usePart] = createCompoundContext<StyleContract>('DateField');

function Root<T extends DateValue>(input: DateFieldProps<T>) {
  const { unstyled, className, ...props } = useDefaults('DateField', input);
  return (
    <Scope value={{ unstyled }}>
      <RACDateField<T> data-slot="date-field" {...props} className={composeClassName<DateFieldRenderProps>(className, unstyled, 'abmex-DateField', () => styles.root())} />
    </Scope>
  );
}

/** `DateField` (root) with `.Label`, `.Input`, `.Description`, `.FieldError`. */
export const DateField = Object.assign(Root, {
  ...dateFieldParts(usePart, 'DateField'),
  Input: partOf<DateFieldInputProps>(usePart, 'DateField', 'Input', DateInput),
});
