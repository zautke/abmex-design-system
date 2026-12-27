import preview from '@abmex/storybook/preview';
import { RangeCalendarHeading } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.Heading renders only inside a RangeCalendar. The visible month; `level` sets its heading level.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/CalendarHeading',
  component: RangeCalendarHeading,
  args: { level: 2 },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.Heading {...args} />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
