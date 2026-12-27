import preview from '@abmex/storybook/preview';
import { RangeCalendarNext } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.Next renders only inside a RangeCalendar. Moves forward one month.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/Next',
  component: RangeCalendarNext,
  args: { 'aria-label': 'Next month', children: '›', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.Heading />
        <RangeCalendar.Next {...args} />
      </div>
      <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
