import preview from '@abmex/storybook/preview';
import { RangeCalendarPrevious } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.Previous renders only inside a RangeCalendar. Moves back one month; `isDisabled` stops it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/Previous',
  component: RangeCalendarPrevious,
  args: { 'aria-label': 'Previous month', children: '‹', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous {...args} />
        <RangeCalendar.Heading />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
