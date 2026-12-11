import preview from '@abmex/storybook/preview';
import { CalendarGridHeader } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.GridHeader renders only inside a Calendar. The weekday row, composed explicitly inside Grid.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarGridHeader',
  component: CalendarGridHeader,
  args: { className: 'border-b border-border', children: (day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell> },
  argTypes: { style: { control: false }, render: { control: false }, children: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>
        <Calendar.GridHeader {...args}>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
        <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
      </Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
