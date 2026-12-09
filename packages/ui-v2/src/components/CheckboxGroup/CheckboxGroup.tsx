// CheckboxGroup: a compound on RAC CheckboxGroup. RAC's root owns the selected
// values, validation and the group's label and description ids; the ABMEX
// Checkboxes the consumer places inside get the shared state through RAC's
// CheckboxGroupStateContext (CCC-7).
//
// Parts: Label, Description, FieldError. Items are ABMEX Checkboxes with a `value`.
import type { ReactElement, Ref } from 'react';
import { CheckboxGroup as RACCheckboxGroup, type CheckboxGroupProps as RACCheckboxGroupProps, type CheckboxGroupRenderProps } from 'react-aria-components/CheckboxGroup';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** CheckboxGroup's look as a recipe, one function per part (OD-1). */
export const checkboxGroupVariants = tv({
  slots: { root: 'flex flex-col gap-2', label: '', description: 'text-sm', fieldError: '' },
});
const styles = checkboxGroupVariants();

export type CheckboxGroupOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { CheckboxGroup?: CheckboxGroupOwnProps }
}

export interface CheckboxGroupProps extends RACCheckboxGroupProps, CheckboxGroupOwnProps {
  /**
   * Classes added after the identity class `abmex-CheckboxGroup` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-CheckboxGroup'
   */
  className?: RACCheckboxGroupProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type CheckboxGroupLabelProps = LabelProps;
export type CheckboxGroupDescriptionProps = Omit<TextProps, 'slot'>;
export type CheckboxGroupFieldErrorProps = FieldErrorProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('CheckboxGroup');

function Root(input: CheckboxGroupProps) {
  const { unstyled, className, ...props } = useDefaults('CheckboxGroup', input);
  return (
    <Scope value={{ unstyled }}>
      <RACCheckboxGroup data-slot="checkbox-group" {...props} className={composeClassName<CheckboxGroupRenderProps>(className, unstyled, 'abmex-CheckboxGroup', () => styles.root())} />
    </Scope>
  );
}

/** `CheckboxGroup` (root) with `.Label`, `.Description`, `.FieldError`. */
export const CheckboxGroup = Object.assign(Root, {
  Label: partOf<CheckboxGroupLabelProps>(usePart, 'CheckboxGroup', 'Label', Label),
  Description: partOf<CheckboxGroupDescriptionProps>(usePart, 'CheckboxGroup', 'Description', Text as (props: CheckboxGroupDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  FieldError: partOf<CheckboxGroupFieldErrorProps>(usePart, 'CheckboxGroup', 'FieldError', FieldError),
});
