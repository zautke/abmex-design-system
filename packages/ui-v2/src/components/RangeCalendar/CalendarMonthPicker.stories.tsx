import preview from '@abmex/storybook/preview';
import { RangeCalendarMonthPicker } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.MonthPicker renders only inside a RangeCalendar. Picks the month; `format` sets how months are named.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/CalendarMonthPicker',
  component: RangeCalendarMonthPicker,
  args: { format: 'long' },
  argTypes: { format: { control: 'inline-radio', options: ['numeric', '2-digit', 'long', 'short', 'narrow'] }, children: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.MonthPicker {...args} />
        <RangeCalendar.YearPicker />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
