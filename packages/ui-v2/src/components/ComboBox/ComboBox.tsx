// ComboBox: a compound on RAC ComboBox. RAC's root owns the input value,
// filtering, the open state, selection, keyboard navigation and validation,
// and hands them to its children through LabelContext, InputContext,
// ButtonContext (the trigger, unslotted), PopoverContext, ListBoxContext,
// TextContext slots and FieldErrorContext (CCC-7).
//
// Parts: Label, Input, Button (opens the list), Value (RAC ComboBoxValue),
// Popover, ListBox (items are ListBox.Item), Description, FieldError.
import type { ReactElement, Ref } from 'react';
import {
  ComboBox as RACComboBox,
  ComboBoxValue as RACComboBoxValue,
  type ComboBoxProps as RACComboBoxProps,
  type ComboBoxRenderProps,
  type ComboBoxValueProps as RACComboBoxValueProps,
} from 'react-aria-components/ComboBox';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Input, type InputProps } from '../Input/Input';
import { Label, type LabelProps } from '../Label/Label';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { Popover, type PopoverProps } from '../Popover/Popover';
import { Text, type TextProps } from '../Text/Text';

/** ComboBox's look as a recipe, one function per part (OD-1). */
export const comboBoxVariants = tv({
  slots: {
    root: 'flex flex-col gap-1',
    label: '',
    input: '',
    button: '',
    value: 'text-sm text-fg',
    popover: 'min-w-(--trigger-width) max-h-72 overflow-auto',
    listBox: '',
    description: 'text-sm',
    fieldError: '',
  },
});
const styles = comboBoxVariants();

export type ComboBoxOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ComboBox?: ComboBoxOwnProps }
}

/** RAC ComboBox's selection modes. */
type ComboBoxMode = 'single' | 'multiple';

export interface ComboBoxProps<T extends object = object, M extends ComboBoxMode = 'single'> extends RACComboBoxProps<T, M>, ComboBoxOwnProps {
  /**
   * Classes added after the identity class `abmex-ComboBox` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ComboBox'
   */
  className?: RACComboBoxProps<T, M>['className'];
  ref?: Ref<HTMLDivElement>;
}
export type ComboBoxLabelProps = LabelProps;
export type ComboBoxInputProps = InputProps;
export type ComboBoxButtonProps = ButtonProps;
export interface ComboBoxValueProps<T extends object = object> extends RACComboBoxValueProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export type ComboBoxPopoverProps = PopoverProps;
export type ComboBoxListBoxProps<T extends object = object> = ListBoxProps<T>;
export type ComboBoxDescriptionProps = Omit<TextProps, 'slot'>;
export type ComboBoxFieldErrorProps = FieldErrorProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('ComboBox');

function Root<T extends object, M extends ComboBoxMode = 'single'>(input: ComboBoxProps<T, M>) {
  const { unstyled, className, ...props } = useDefaults('ComboBox', input);
  return (
    <Scope value={{ unstyled }}>
      <RACComboBox<T, M> data-slot="combo-box" {...props} className={composeClassName<ComboBoxRenderProps>(className, unstyled, 'abmex-ComboBox', () => styles.root())} />
    </Scope>
  );
}

/** `ComboBox` (root) with `.Label`, `.Input`, `.Button`, `.Value`, `.Popover`, `.ListBox`, `.Description`, `.FieldError`. */
export const ComboBox = Object.assign(Root, {
  Label: partOf<ComboBoxLabelProps>(usePart, 'ComboBox', 'Label', Label),
  Input: partOf<ComboBoxInputProps>(usePart, 'ComboBox', 'Input', Input),
  Button: partOf<ComboBoxButtonProps>(usePart, 'ComboBox', 'Button', Button, { preset: { variant: 'ghost', size: 'sm' } }),
  Value: partOf<ComboBoxValueProps>(usePart, 'ComboBox', 'Value', RACComboBoxValue, { rac: true, defaults: styles.value() }) as <T extends object>(props: ComboBoxValueProps<T>) => ReactElement,
  Popover: partOf<ComboBoxPopoverProps>(usePart, 'ComboBox', 'Popover', Popover, { defaults: styles.popover() }),
  ListBox: partOf<ComboBoxListBoxProps>(usePart, 'ComboBox', 'ListBox', ListBox) as <T extends object>(props: ComboBoxListBoxProps<T>) => ReactElement,
  Description: partOf<ComboBoxDescriptionProps>(usePart, 'ComboBox', 'Description', Text as (props: ComboBoxDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  FieldError: partOf<ComboBoxFieldErrorProps>(usePart, 'ComboBox', 'FieldError', FieldError),
});
