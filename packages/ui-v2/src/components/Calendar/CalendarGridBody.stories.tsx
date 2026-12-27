import preview from '@abmex/storybook/preview';
import { CalendarGridBody } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.GridBody renders only inside a Calendar. The weeks, composed explicitly inside Grid.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarGridBody',
  component: CalendarGridBody,
  args: { className: 'text-fg', children: (date) => <Calendar.Cell date={date} /> },
  argTypes: { style: { control: false }, render: { control: false }, children: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>
        <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
        <Calendar.GridBody {...args}>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
      </Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
