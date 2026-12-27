import preview from '@abmex/storybook/preview';
import { RangeCalendarGrid } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.Grid renders only inside a RangeCalendar. The month table; `weekdayStyle` sets the weekday names.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/CalendarGrid',
  component: RangeCalendarGrid,
  args: { weekdayStyle: 'narrow' },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false }, weekdayStyle: { control: 'inline-radio', options: ['narrow', 'short', 'long'] }, offset: { control: false }, children: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.Heading />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid {...args}>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
