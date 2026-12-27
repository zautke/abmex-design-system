// DatePicker: a compound on RAC DatePicker. RAC owns the value, the open
// state and the wiring between the field, the button, the popover and the
// calendar, through LabelContext, GroupContext, DateFieldContext,
// ButtonContext (unslotted), PopoverContext, DialogContext, CalendarContext,
// TextContext slots and FieldErrorContext (CCC-7).
//
// Parts: Label, Group, Input (DateInput), Button, Popover, Dialog, Calendar,
// Description, FieldError.
import type { ReactElement, Ref } from 'react';
import type { DateValue } from 'react-aria-components';
import type { CalendarSelectionMode } from 'react-aria-components/Calendar';
import { DatePicker as RACDatePicker, type DatePickerProps as RACDatePickerProps, type DatePickerRenderProps } from 'react-aria-components/DatePicker';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { Calendar, type CalendarProps } from '../Calendar/Calendar';
import { dateFieldParts, dateFieldVariants } from '../DateField/DateField';
import { DateInput, type DateInputProps } from '../DateInput/DateInput';
import { Dialog, type DialogProps } from '../Dialog/Dialog';
import { Group, type GroupProps } from '../Group/Group';
import { Popover, type PopoverProps } from '../Popover/Popover';

/** DatePicker's look as a recipe, one function per part (OD-1). */
export const datePickerVariants = tv({
  extend: dateFieldVariants,
  slots: { group: 'w-fit gap-1 pe-1', input: 'border-0 bg-transparent px-1', button: 'h-6 px-1', dialog: 'p-3' },
});
const styles = datePickerVariants();

export type DatePickerOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { DatePicker?: DatePickerOwnProps }
}

export interface DatePickerProps<T extends DateValue = DateValue> extends RACDatePickerProps<T>, DatePickerOwnProps {
  /**
   * Classes added after the identity class `abmex-DatePicker` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-DatePicker'
   */
  className?: RACDatePickerProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('DatePicker');

function Root<T extends DateValue>(input: DatePickerProps<T>) {
  const { unstyled, className, ...props } = useDefaults('DatePicker', input);
  return (
    <Scope value={{ unstyled }}>
      <RACDatePicker<T> data-slot="date-picker" {...props} className={composeClassName<DatePickerRenderProps>(className, unstyled, 'abmex-DatePicker', () => styles.root())} />
    </Scope>
  );
}

/** `DatePicker` (root) with `.Label`, `.Group`, `.Input`, `.Button`, `.Popover`, `.Dialog`, `.Calendar`, `.Description`, `.FieldError`. */
export const DatePicker = Object.assign(Root, {
  ...dateFieldParts(usePart, 'DatePicker'),
  Group: partOf<GroupProps>(usePart, 'DatePicker', 'Group', Group, { defaults: styles.group() }),
  Input: partOf<DateInputProps>(usePart, 'DatePicker', 'Input', DateInput, { defaults: styles.input() }),
  Button: partOf<ButtonProps>(usePart, 'DatePicker', 'Button', Button, { preset: { variant: 'ghost', size: 'sm' }, defaults: styles.button() }),
  Popover: partOf<PopoverProps>(usePart, 'DatePicker', 'Popover', Popover),
  Dialog: partOf<DialogProps>(usePart, 'DatePicker', 'Dialog', Dialog, { defaults: styles.dialog() }),
  /** The ABMEX Calendar, with RAC Calendar's type parameters (value type and selection mode). */
  Calendar: partOf<CalendarProps>(usePart, 'DatePicker', 'Calendar', Calendar) as <T extends DateValue, M extends CalendarSelectionMode = 'single'>(props: CalendarProps<T, M>) => ReactElement,
});
