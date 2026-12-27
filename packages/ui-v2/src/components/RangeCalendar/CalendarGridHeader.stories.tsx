import preview from '@abmex/storybook/preview';
import { RangeCalendarGridHeader } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.GridHeader renders only inside a RangeCalendar. The weekday row, composed explicitly inside Grid.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/CalendarGridHeader',
  component: RangeCalendarGridHeader,
  args: { className: 'border-b border-border', children: (day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell> },
  argTypes: { style: { control: false }, render: { control: false }, children: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.Heading />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>
        <RangeCalendar.GridHeader {...args}>{(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
        <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
      </RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
