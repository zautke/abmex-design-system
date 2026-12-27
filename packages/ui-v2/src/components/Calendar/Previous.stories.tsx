import preview from '@abmex/storybook/preview';
import { CalendarPrevious } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.Previous renders only inside a Calendar. Moves back one month; `isDisabled` stops it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/Previous',
  component: CalendarPrevious,
  args: { 'aria-label': 'Previous month', children: '‹', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous {...args} />
        <Calendar.Heading />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
