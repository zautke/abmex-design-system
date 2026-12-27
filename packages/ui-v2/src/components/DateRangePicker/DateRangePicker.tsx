// DateRangePicker: a compound on RAC DateRangePicker; DatePicker's pattern
// with two DateInputs in RAC's "start" and "end" slots and a RangeCalendar.
//
// Parts: Label, Group, Start and End (DateInput), Button, Popover, Dialog,
// RangeCalendar, Description, FieldError.
import type { ReactElement, Ref } from 'react';
import type { DateValue } from 'react-aria-components';
import { DateRangePicker as RACDateRangePicker, type DateRangePickerProps as RACDateRangePickerProps, type DateRangePickerRenderProps } from 'react-aria-components/DateRangePicker';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { dateFieldParts } from '../DateField/DateField';
import { DateInput, type DateInputProps } from '../DateInput/DateInput';
import { datePickerVariants } from '../DatePicker/DatePicker';
import { Dialog, type DialogProps } from '../Dialog/Dialog';
import { Group, type GroupProps } from '../Group/Group';
import { Popover, type PopoverProps } from '../Popover/Popover';
import { RangeCalendar, type RangeCalendarProps } from '../RangeCalendar/RangeCalendar';

/** DateRangePicker's look as a recipe (OD-1): DatePicker's. */
export const dateRangePickerVariants = datePickerVariants;
const styles = dateRangePickerVariants();

export type DateRangePickerOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { DateRangePicker?: DateRangePickerOwnProps }
}

export interface DateRangePickerProps<T extends DateValue = DateValue> extends RACDateRangePickerProps<T>, DateRangePickerOwnProps {
  /**
   * Classes added after the identity class `abmex-DateRangePicker` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-DateRangePicker'
   */
  className?: RACDateRangePickerProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export type DateRangePickerInputProps = DateInputProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('DateRangePicker');

function Root<T extends DateValue>(input: DateRangePickerProps<T>) {
  const { unstyled, className, ...props } = useDefaults('DateRangePicker', input);
  return (
    <Scope value={{ unstyled }}>
      <RACDateRangePicker<T> data-slot="date-range-picker" {...props} className={composeClassName<DateRangePickerRenderProps>(className, unstyled, 'abmex-DateRangePicker', () => styles.root())} />
    </Scope>
  );
}

const edge = (name: 'Start' | 'End') =>
  partOf<DateRangePickerInputProps>(usePart, 'DateRangePicker', name, DateInput as (props: DateRangePickerInputProps) => ReactElement, {
    slot: name.toLowerCase(),
    defaults: styles.input(),
  });

/** `DateRangePicker` (root) with `.Label`, `.Group`, `.Start`, `.End`, `.Button`, `.Popover`, `.Dialog`, `.RangeCalendar`, `.Description`, `.FieldError`. */
export const DateRangePicker = Object.assign(Root, {
  ...dateFieldParts(usePart, 'DateRangePicker'),
  Group: partOf<GroupProps>(usePart, 'DateRangePicker', 'Group', Group, { defaults: styles.group() }),
  Start: edge('Start'),
  End: edge('End'),
  Button: partOf<ButtonProps>(usePart, 'DateRangePicker', 'Button', Button, { preset: { variant: 'ghost', size: 'sm' }, defaults: styles.button() }),
  Popover: partOf<PopoverProps>(usePart, 'DateRangePicker', 'Popover', Popover),
  Dialog: partOf<DialogProps>(usePart, 'DateRangePicker', 'Dialog', Dialog, { defaults: styles.dialog() }),
  /** The ABMEX RangeCalendar, with RAC RangeCalendar's value type parameter. */
  RangeCalendar: partOf<RangeCalendarProps>(usePart, 'DateRangePicker', 'RangeCalendar', RangeCalendar) as <T extends DateValue>(props: RangeCalendarProps<T>) => ReactElement,
});
