import preview from '@abmex/storybook/preview';
import { CalendarMonthPicker } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.MonthPicker renders only inside a Calendar. Picks the month; `format` sets how months are named.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarMonthPicker',
  component: CalendarMonthPicker,
  args: { format: 'long' },
  argTypes: { format: { control: 'inline-radio', options: ['numeric', '2-digit', 'long', 'short', 'narrow'] }, children: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.MonthPicker {...args} />
        <Calendar.YearPicker />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
