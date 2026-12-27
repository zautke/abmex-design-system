import preview from '@abmex/storybook/preview';
import { RangeCalendarHeaderCell } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.HeaderCell renders only inside a RangeCalendar. One weekday name, rendered per weekday by GridHeader.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/CalendarHeaderCell',
  component: RangeCalendarHeaderCell,
  args: { className: 'text-primary' },
  argTypes: { style: { control: false }, render: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.Heading />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>
        <RangeCalendar.GridHeader>{(day) => <RangeCalendar.HeaderCell {...args}>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
        <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
      </RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
