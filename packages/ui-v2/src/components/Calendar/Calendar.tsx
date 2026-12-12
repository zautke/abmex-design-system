// Calendar: a compound on RAC Calendar. RAC owns the visible month, focused
// and selected dates, locale and calendar system, keyboard grid navigation and
// validation. The heading and grid pieces are RAC's, shared only by Calendar
// and RangeCalendar, so both expose them as the same dot parts (CCC-6):
// Heading (CalendarHeading), Grid, GridHeader, HeaderCell, GridBody, Cell.
// Previous and Next are the ABMEX Button in RAC's "previous" and "next" slots.
import type { ReactElement, Ref } from 'react';
import type { DateValue } from 'react-aria-components';
import {
  Calendar as RACCalendar,
  CalendarCell as RACCalendarCell,
  CalendarGrid as RACCalendarGrid,
  CalendarGridBody as RACCalendarGridBody,
  CalendarGridHeader as RACCalendarGridHeader,
  CalendarHeaderCell as RACCalendarHeaderCell,
  CalendarHeading as RACCalendarHeading,
  CalendarMonthPicker as RACCalendarMonthPicker,
  CalendarYearPicker as RACCalendarYearPicker,
  type CalendarMonthPickerProps as RACCalendarMonthPickerProps,
  type CalendarYearPickerProps as RACCalendarYearPickerProps,
  type CalendarCellProps as RACCalendarCellProps,
  type CalendarGridBodyProps as RACCalendarGridBodyProps,
  type CalendarGridHeaderProps as RACCalendarGridHeaderProps,
  type CalendarGridProps as RACCalendarGridProps,
  type CalendarHeaderCellProps as RACCalendarHeaderCellProps,
  type CalendarHeadingProps as RACCalendarHeadingProps,
  type CalendarProps as RACCalendarProps,
  type CalendarRenderProps,
  type CalendarSelectionMode,
} from 'react-aria-components/Calendar';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, createCompoundContext, kebab, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { ListBox } from '../ListBox/ListBox';
import { Select } from '../Select/Select';

/** Calendar's look as a recipe, one function per part (OD-1). RangeCalendar extends it. */
export const calendarVariants = tv({
  slots: {
    root: 'inline-flex flex-col gap-2 text-sm text-fg',
    heading: 'flex-1 text-center font-medium',
    previous: 'px-2',
    next: 'px-2',
    grid: 'border-collapse',
    gridHeader: '',
    headerCell: 'size-8 text-center text-xs font-medium text-fg-muted',
    gridBody: '',
    picker: 'w-fit',
    cell: [
      'flex size-8 items-center justify-center rounded-base cursor-default outline-none transition-colors duration-fast',
      'hover:bg-surface-2 selected:bg-primary selected:not-unavailable:text-primary-fg outside-month:hidden',
      'disabled:opacity-disabled unavailable:line-through unavailable:text-fg-muted invalid:bg-danger invalid:text-danger-fg',
    ],
  },
});

export type CalendarOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Calendar?: CalendarOwnProps }
}

export interface CalendarProps<T extends DateValue = DateValue, M extends CalendarSelectionMode = 'single'> extends RACCalendarProps<T, M>, CalendarOwnProps {
  /**
   * Classes added after the identity class `abmex-Calendar` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Calendar'
   */
  className?: RACCalendarProps<T, M>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface CalendarHeadingProps extends RACCalendarHeadingProps {
  ref?: Ref<HTMLHeadingElement>;
}
export type CalendarStepProps = ButtonProps;
export interface CalendarGridProps extends RACCalendarGridProps {
  ref?: Ref<HTMLTableElement>;
}
export interface CalendarGridHeaderProps extends RACCalendarGridHeaderProps {
  ref?: Ref<HTMLTableSectionElement>;
}
export interface CalendarHeaderCellProps extends RACCalendarHeaderCellProps {
  ref?: Ref<HTMLTableCellElement>;
}
export interface CalendarGridBodyProps extends RACCalendarGridBodyProps {
  ref?: Ref<HTMLTableSectionElement>;
}
export interface CalendarCellProps extends RACCalendarCellProps {
  ref?: Ref<HTMLTableCellElement>;
}
/** RAC's picker props; `children` is optional: by default the picker is an ABMEX Select. */
export type CalendarMonthPickerProps = Omit<RACCalendarMonthPickerProps, 'children'> & Partial<Pick<RACCalendarMonthPickerProps, 'children'>>;
export type CalendarYearPickerProps = Omit<RACCalendarYearPickerProps, 'children'> & Partial<Pick<RACCalendarYearPickerProps, 'children'>>;

interface PickerAria {
  'aria-label': string;
  value: string | number;
  onChange: (key: string | number | null) => void;
  items: { id: number; formatted: string }[];
}

type CalendarStyles = ReturnType<typeof calendarVariants>;

/** The dot parts Calendar and RangeCalendar share, bound to one compound's scope. */
export function calendarParts(usePart: (part: string) => StyleContract, component: 'Calendar' | 'RangeCalendar', styles: CalendarStyles) {
  const step = (name: 'Previous' | 'Next') =>
    partOf<CalendarStepProps>(usePart, component, name, Button as (props: CalendarStepProps) => ReactElement, {
      slot: name.toLowerCase(),
      preset: { variant: 'ghost', size: 'sm' },
      defaults: name === 'Previous' ? styles.previous() : styles.next(),
    });
  const RawGrid = partOf<CalendarGridProps>(usePart, component, 'Grid', RACCalendarGrid, { rac: true, defaults: styles.grid() });
  const GridHeader = partOf<CalendarGridHeaderProps>(usePart, component, 'GridHeader', RACCalendarGridHeader, { rac: true, defaults: styles.gridHeader() });
  const HeaderCell = partOf<CalendarHeaderCellProps>(usePart, component, 'HeaderCell', RACCalendarHeaderCell, { rac: true, defaults: styles.headerCell() });
  const GridBody = partOf<CalendarGridBodyProps>(usePart, component, 'GridBody', RACCalendarGridBody, { rac: true, defaults: styles.gridBody() });
  const Cell = partOf<CalendarCellProps>(usePart, component, 'Cell', RACCalendarCell, { rac: true, defaults: styles.cell() });
  // RAC's shorthand `<CalendarGrid>{(date) => …}</CalendarGrid>` renders RAC's own
  // header and body with react-aria-* classes (N6); the ABMEX shorthand composes
  // the same RAC pieces as ABMEX parts instead.
  function Grid({ children, ...props }: CalendarGridProps) {
    if (typeof children !== 'function') return <RawGrid {...props}>{children}</RawGrid>;
    return (
      <RawGrid {...props}>
        <GridHeader>{(day) => <HeaderCell>{day}</HeaderCell>}</GridHeader>
        <GridBody>{children}</GridBody>
      </RawGrid>
    );
  }
  // RAC's month and year pickers render no element: they compute the label, value, change handler
  // and items and hand them to a render function. By default ABMEX renders them as an ABMEX Select
  // (an internally rendered part); a consumer's `children` replaces it.
  const picker = (part: 'MonthPicker' | 'YearPicker') => (aria: PickerAria, unstyled: boolean | undefined) => {
    return (
      <Select
        aria-label={aria['aria-label']}
        selectedKey={aria.value}
        onSelectionChange={(key) => aria.onChange(key)}
        data-slot={`${kebab(component)}-${kebab(part)}`}
        unstyled={unstyled}
        className={cn(`abmex-${component}-${part}`, !unstyled && styles.picker())}
      >
        <Select.Trigger size="sm" variant="ghost"><Select.Value /><Select.Indicator /></Select.Trigger>
        <Select.Popover>
          <Select.ListBox items={aria.items}>{(item) => <ListBox.Item id={item.id}>{item.formatted}</ListBox.Item>}</Select.ListBox>
        </Select.Popover>
      </Select>
    );
  };
  const renderMonth = picker('MonthPicker');
  const renderYear = picker('YearPicker');
  function MonthPicker({ children, ...props }: CalendarMonthPickerProps) {
    const { unstyled } = usePart('MonthPicker');
    return <RACCalendarMonthPicker {...props}>{children ?? ((aria) => renderMonth(aria as unknown as PickerAria, unstyled))}</RACCalendarMonthPicker>;
  }
  function YearPicker({ children, ...props }: CalendarYearPickerProps) {
    const { unstyled } = usePart('YearPicker');
    return <RACCalendarYearPicker {...props}>{children ?? ((aria) => renderYear(aria as unknown as PickerAria, unstyled))}</RACCalendarYearPicker>;
  }
  return { Heading: partOf<CalendarHeadingProps>(usePart, component, 'Heading', RACCalendarHeading, { rac: true, defaults: styles.heading() }), Previous: step('Previous'), Next: step('Next'), MonthPicker, YearPicker, Grid, GridHeader, HeaderCell, GridBody, Cell };
}

const styles = calendarVariants();
const [Scope, usePart] = createCompoundContext<StyleContract>('Calendar');

function Root<T extends DateValue, M extends CalendarSelectionMode = 'single'>(input: CalendarProps<T, M>) {
  const { unstyled, className, ...props } = useDefaults('Calendar', input);
  return (
    <Scope value={{ unstyled }}>
      <RACCalendar<T, M> data-slot="calendar" {...props} className={composeClassName<CalendarRenderProps<M>>(className, unstyled, 'abmex-Calendar', () => styles.root())} />
    </Scope>
  );
}

/** `Calendar` (root) with `.Heading`, `.Previous`, `.Next`, `.MonthPicker`, `.YearPicker`, `.Grid`, `.GridHeader`, `.HeaderCell`, `.GridBody`, `.Cell`. */
export const Calendar = Object.assign(Root, calendarParts(usePart, 'Calendar', styles));
