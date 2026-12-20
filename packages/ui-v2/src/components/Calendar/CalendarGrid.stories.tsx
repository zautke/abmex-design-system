import preview from '@abmex/storybook/preview';
import { CalendarGrid } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.Grid renders only inside a Calendar. The month table; `weekdayStyle` sets the weekday names.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarGrid',
  component: CalendarGrid,
  args: { weekdayStyle: 'narrow' },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false }, weekdayStyle: { control: 'inline-radio', options: ['narrow', 'short', 'long'] }, offset: { control: false }, children: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid {...args}>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
