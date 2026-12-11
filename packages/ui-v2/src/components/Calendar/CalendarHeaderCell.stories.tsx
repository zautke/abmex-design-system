import preview from '@abmex/storybook/preview';
import { CalendarHeaderCell } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.HeaderCell renders only inside a Calendar. One weekday name, rendered per weekday by GridHeader.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarHeaderCell',
  component: CalendarHeaderCell,
  args: { className: 'text-primary' },
  argTypes: { style: { control: false }, render: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>
        <Calendar.GridHeader>{(day) => <Calendar.HeaderCell {...args}>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
        <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
      </Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
