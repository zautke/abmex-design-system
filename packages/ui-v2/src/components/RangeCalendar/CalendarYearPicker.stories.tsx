import preview from '@abmex/storybook/preview';
import { RangeCalendarYearPicker } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.YearPicker renders only inside a RangeCalendar. Picks the year; `visibleYears` sets how many it lists.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/CalendarYearPicker',
  component: RangeCalendarYearPicker,
  args: { visibleYears: 20 },
  argTypes: { format: { control: false }, children: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.MonthPicker />
        <RangeCalendar.YearPicker {...args} />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
