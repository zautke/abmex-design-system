// React Aria's hooks examples for Calendar, RangeCalendar, DateField, TimeField,
// DatePicker and DateRangePicker, styled with ABMEX tokens (story support, not
// exported).
import { createCalendar, type CalendarDate } from '@internationalized/date';
import { useRef, type ReactNode } from 'react';
import { useLocale } from 'react-aria/I18nProvider';
import { mergeProps } from 'react-aria/mergeProps';
import {
  useCalendar,
  useCalendarCell,
  useCalendarGrid,
  useCalendarHeading,
  useCalendarMonthPicker,
  useCalendarYearPicker,
  type AriaCalendarProps,
  type DateValue,
} from 'react-aria/useCalendar';
import { useDateField, useDateSegment, type AriaDateFieldProps } from 'react-aria/useDateField';
import { useDatePicker, type AriaDatePickerProps } from 'react-aria/useDatePicker';
import { useDateRangePicker, type AriaDateRangePickerProps } from 'react-aria/useDateRangePicker';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useRangeCalendar, type AriaRangeCalendarProps } from 'react-aria/useRangeCalendar';
import { useTimeField, type AriaTimeFieldProps, type TimeValue } from 'react-aria/useTimeField';
import { Item } from 'react-stately/Item';
import { useCalendarState, type CalendarState } from 'react-stately/useCalendarState';
import { useDateFieldState, type DateFieldState, type DateSegment as Segment } from 'react-stately/useDateFieldState';
import { useDatePickerState } from 'react-stately/useDatePickerState';
import { useDateRangePickerState } from 'react-stately/useDateRangePickerState';
import { useRangeCalendarState, type RangeCalendarState } from 'react-stately/useRangeCalendarState';
import { useTimeFieldState } from 'react-stately/useTimeFieldState';
import { Button } from './button';
import { Select } from './listbox';
import { Dialog, Popover } from './overlay';
import { look, useMark } from './shared';

type AnyCalendarState = CalendarState | RangeCalendarState;

export interface CalendarProps extends AriaCalendarProps<DateValue> {
  /** Shows month and year pickers under the heading. */
  showPickers?: boolean;
}

export function Calendar({ showPickers, ...props }: CalendarProps) {
  const { locale } = useLocale();
  const state = useCalendarState({ ...props, locale, createCalendar });
  const { calendarProps, prevButtonProps, nextButtonProps } = useCalendar(props, state);
  return (
    <div {...calendarProps} {...useMark('useCalendar')} className={`inline-flex flex-col gap-2 rounded-base p-1 ${look.mark}`}>
      <CalendarHeader state={state} prevButtonProps={prevButtonProps} nextButtonProps={nextButtonProps} showPickers={showPickers} />
      <CalendarGrid state={state} />
    </div>
  );
}

export function RangeCalendar({ showPickers, ...props }: AriaRangeCalendarProps<DateValue> & { showPickers?: boolean }) {
  const { locale } = useLocale();
  const state = useRangeCalendarState({ ...props, locale, createCalendar });
  const ref = useRef<HTMLDivElement>(null);
  const { calendarProps, prevButtonProps, nextButtonProps } = useRangeCalendar(props, state, ref);
  return (
    <div {...calendarProps} {...useMark('useRangeCalendar')} ref={ref} className={`inline-flex flex-col gap-2 rounded-base p-1 ${look.mark}`}>
      <CalendarHeader state={state} prevButtonProps={prevButtonProps} nextButtonProps={nextButtonProps} showPickers={showPickers} />
      <CalendarGrid state={state} />
    </div>
  );
}

type NavButtonProps = ReturnType<typeof useCalendar>['prevButtonProps'];

function CalendarHeader({ state, prevButtonProps, nextButtonProps, showPickers }: { state: AnyCalendarState; prevButtonProps: NavButtonProps; nextButtonProps: NavButtonProps; showPickers?: boolean }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Button {...prevButtonProps}>‹</Button>
        <CalendarHeading state={state} />
        <Button {...nextButtonProps}>›</Button>
      </div>
      {showPickers && (
        <div className="flex gap-2">
          <MonthPicker state={state} />
          <YearPicker state={state} />
        </div>
      )}
    </>
  );
}

export function CalendarHeading({ state }: { state: AnyCalendarState }) {
  // A localized heading for the visible month, such as "December 2026".
  const heading = useCalendarHeading({}, state);
  return <h2 {...useMark('useCalendarHeading')} className={`m-0 rounded-base px-1 text-base font-medium ${look.mark}`}>{heading}</h2>;
}

export function MonthPicker({ state }: { state: AnyCalendarState }) {
  const { items, value, onChange, 'aria-label': ariaLabel } = useCalendarMonthPicker({ format: 'long' }, state);
  return (
    <span {...useMark('useCalendarMonthPicker')} className={`rounded-base ${look.mark}`}>
      <Select aria-label={ariaLabel} items={items} selectedKey={String(value)} onSelectionChange={(key) => onChange(key === null ? null : Number(key))}>
        {(item) => <Item key={(item as { id: number }).id}>{(item as { formatted: string }).formatted}</Item>}
      </Select>
    </span>
  );
}

export function YearPicker({ state }: { state: AnyCalendarState }) {
  const { items, value, onChange, 'aria-label': ariaLabel } = useCalendarYearPicker({ visibleYears: 11 }, state);
  return (
    <span {...useMark('useCalendarYearPicker')} className={`rounded-base ${look.mark}`}>
      <Select aria-label={ariaLabel} items={items} selectedKey={String(value)} onSelectionChange={(key) => onChange(key === null ? null : Number(key))}>
        {(item) => <Item key={(item as { id: number }).id}>{(item as { formatted: string }).formatted}</Item>}
      </Select>
    </span>
  );
}

export function CalendarGrid({ state }: { state: AnyCalendarState }) {
  const { gridProps, headerProps, weekDays, weeksInMonth } = useCalendarGrid({}, state);
  return (
    <table {...gridProps} {...useMark('useCalendarGrid')} className={`border-collapse rounded-base ${look.mark}`}>
      <thead {...headerProps}>
        <tr>{weekDays.map((day, i) => <th key={i} className="pb-1 text-xs font-normal text-fg-muted">{day}</th>)}</tr>
      </thead>
      <tbody>
        {[...new Array(weeksInMonth).keys()].map((week) => (
          <tr key={week}>
            {state.getDatesInWeek(week).map((date, i) => (date ? <CalendarCell key={i} state={state} date={date} /> : <td key={i} />))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function CalendarCell({ state, date }: { state: AnyCalendarState; date: CalendarDate }) {
  const ref = useRef<HTMLDivElement>(null);
  const { cellProps, buttonProps, isSelected, isOutsideVisibleRange, isDisabled, isUnavailable, formattedDate } = useCalendarCell({ date }, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <td {...cellProps} className="p-0">
      <div
        {...mergeProps(buttonProps, focusProps)}
        {...useMark('useCalendarCell')}
        ref={ref}
        hidden={isOutsideVisibleRange}
        className={`grid size-8 cursor-default place-items-center rounded-base text-sm data-selected:bg-primary data-selected:text-primary-fg data-unavailable:line-through data-disabled:opacity-disabled ${look.focusRing} ${look.mark}`}
        data-selected={isSelected || undefined}
        data-disabled={isDisabled || undefined}
        data-unavailable={isUnavailable || undefined}
        data-focus-visible={isFocusVisible || undefined}>
        {formattedDate}
      </div>
    </td>
  );
}

const segmentLook = `rounded-base px-0.5 tabular-nums outline-none focus:bg-primary focus:text-primary-fg data-placeholder:text-fg-muted ${look.mark}`;

export function DateSegment({ segment, state }: { segment: Segment; state: DateFieldState }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { segmentProps } = useDateSegment(segment, state, ref);
  return (
    <span {...segmentProps} {...useMark('useDateSegment')} ref={ref} className={segmentLook} data-placeholder={segment.isPlaceholder || undefined}>
      {segment.text}
    </span>
  );
}

const inputLook = 'flex h-8 items-center rounded-field border border-border bg-surface px-2 text-sm text-fg focus-within:outline-solid focus-within:outline-focus focus-within:outline-(length:--ring-width)';

export function DateField(props: AriaDateFieldProps<DateValue>) {
  const { locale } = useLocale();
  const state = useDateFieldState({ ...props, locale, createCalendar });
  const ref = useRef<HTMLDivElement>(null);
  const { labelProps, fieldProps } = useDateField(props, state, ref);
  return (
    <div {...useMark('useDateField')} className={`inline-flex flex-col gap-1 rounded-base ${look.mark}`}>
      {props.label && <span {...labelProps} className={look.label}>{props.label}</span>}
      <div {...fieldProps} ref={ref} className={inputLook}>
        {state.segments.map((segment, i) => <DateSegment key={i} segment={segment} state={state} />)}
      </div>
    </div>
  );
}

export function TimeField(props: AriaTimeFieldProps<TimeValue>) {
  const { locale } = useLocale();
  const state = useTimeFieldState({ ...props, locale });
  const ref = useRef<HTMLDivElement>(null);
  const { labelProps, fieldProps } = useTimeField(props, state, ref);
  return (
    <div {...useMark('useTimeField')} className={`inline-flex flex-col gap-1 rounded-base ${look.mark}`}>
      <span {...labelProps} className={look.label}>{props.label}</span>
      <div {...fieldProps} ref={ref} className={inputLook}>
        {state.segments.map((segment, i) => <DateSegment key={i} segment={segment} state={state} />)}
      </div>
    </div>
  );
}

function PickerGroup({ groupProps, groupRef, children }: { groupProps: object; groupRef: React.RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return <div {...groupProps} ref={groupRef} className="flex items-center gap-1">{children}</div>;
}

export function DatePicker(props: AriaDatePickerProps<DateValue>) {
  const state = useDatePickerState(props);
  const ref = useRef<HTMLDivElement>(null);
  const { groupProps, labelProps, fieldProps, buttonProps, dialogProps, calendarProps } = useDatePicker(props, state, ref);
  return (
    <div {...useMark('useDatePicker')} className={`inline-flex flex-col gap-1 rounded-base ${look.mark}`}>
      <span {...labelProps} className={look.label}>{props.label}</span>
      <PickerGroup groupProps={groupProps} groupRef={ref}>
        <DateField {...fieldProps} />
        <Button {...buttonProps}>▾</Button>
      </PickerGroup>
      {state.isOpen && (
        <Popover state={state} triggerRef={ref} placement="bottom start">
          <Dialog {...dialogProps}><Calendar {...calendarProps} /></Dialog>
        </Popover>
      )}
    </div>
  );
}

export function DateRangePicker(props: AriaDateRangePickerProps<DateValue>) {
  const state = useDateRangePickerState(props);
  const ref = useRef<HTMLDivElement>(null);
  const { groupProps, labelProps, startFieldProps, endFieldProps, buttonProps, dialogProps, calendarProps } = useDateRangePicker(props, state, ref);
  return (
    <div {...useMark('useDateRangePicker')} className={`inline-flex flex-col gap-1 rounded-base ${look.mark}`}>
      <span {...labelProps} className={look.label}>{props.label}</span>
      <PickerGroup groupProps={groupProps} groupRef={ref}>
        <DateField {...startFieldProps} />
        <span aria-hidden="true">–</span>
        <DateField {...endFieldProps} />
        <Button {...buttonProps}>▾</Button>
      </PickerGroup>
      {state.isOpen && (
        <Popover state={state} triggerRef={ref} placement="bottom start">
          <Dialog {...dialogProps}><RangeCalendar {...calendarProps} /></Dialog>
        </Popover>
      )}
    </div>
  );
}
