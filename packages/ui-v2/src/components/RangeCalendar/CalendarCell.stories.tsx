import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { RangeCalendarCell } from '../../contract/__tests__/parts/RangeCalendar';
import { RangeCalendar } from './RangeCalendar';

// RangeCalendar.Cell renders only inside a RangeCalendar. One date; every cell gets the controls.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar/CalendarCell',
  component: RangeCalendarCell,
  args: { onHoverChange: fn(), date: undefined as never /* set per cell by the Grid's child function */ },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false }, date: { control: false }, children: { control: false } },
  render: (args) => (
    <RangeCalendar aria-label="Trip dates">
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.Heading />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell {...args} date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
