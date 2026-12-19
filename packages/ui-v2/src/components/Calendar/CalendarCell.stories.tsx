import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { CalendarCell } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.Cell renders only inside a Calendar. One date; every cell gets the controls.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarCell',
  component: CalendarCell,
  args: { onHoverChange: fn(), date: undefined as never /* set per cell by the Grid's child function */ },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false }, date: { control: false }, children: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>{(date) => <Calendar.Cell {...args} date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
