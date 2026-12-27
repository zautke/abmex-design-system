import preview from '@abmex/storybook/preview';
import { CalendarYearPicker } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.YearPicker renders only inside a Calendar. Picks the year; `visibleYears` sets how many it lists.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarYearPicker',
  component: CalendarYearPicker,
  args: { visibleYears: 20 },
  argTypes: { format: { control: false }, children: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.MonthPicker />
        <Calendar.YearPicker {...args} />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
