// RangeCalendar: a compound on RAC RangeCalendar; the same parts as Calendar
// (they are RAC pieces shared by the two patterns), selecting a start and end.
import type { Ref } from 'react';
import type { DateValue } from 'react-aria-components';
import { RangeCalendar as RACRangeCalendar, type RangeCalendarProps as RACRangeCalendarProps, type RangeCalendarRenderProps } from 'react-aria-components/RangeCalendar';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, useDefaults, type StyleContract } from '../../contract/contract';
import { calendarParts, calendarVariants } from '../Calendar/Calendar';

/** RangeCalendar's look as a recipe (OD-1): Calendar's, with the range band. */
export const rangeCalendarVariants = tv({
  extend: calendarVariants,
  slots: { cell: 'selected:rounded-none selection-start:rounded-s-base selection-end:rounded-e-base selected:bg-primary-soft selected:not-unavailable:text-primary-soft-fg selection-start:bg-primary selection-start:not-unavailable:text-primary-fg selection-end:bg-primary selection-end:not-unavailable:text-primary-fg' },
});
const styles = rangeCalendarVariants();

export type RangeCalendarOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { RangeCalendar?: RangeCalendarOwnProps }
}

export interface RangeCalendarProps<T extends DateValue = DateValue> extends RACRangeCalendarProps<T>, RangeCalendarOwnProps {
  /**
   * Classes added after the identity class `abmex-RangeCalendar` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-RangeCalendar'
   */
  className?: RACRangeCalendarProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('RangeCalendar');

function Root<T extends DateValue>(input: RangeCalendarProps<T>) {
  const { unstyled, className, ...props } = useDefaults('RangeCalendar', input);
  return (
    <Scope value={{ unstyled }}>
      <RACRangeCalendar<T> data-slot="range-calendar" {...props} className={composeClassName<RangeCalendarRenderProps>(className, unstyled, 'abmex-RangeCalendar', () => styles.root())} />
    </Scope>
  );
}

/** `RangeCalendar` (root) with Calendar's parts. */
export const RangeCalendar = Object.assign(Root, calendarParts(usePart, 'RangeCalendar', styles));
