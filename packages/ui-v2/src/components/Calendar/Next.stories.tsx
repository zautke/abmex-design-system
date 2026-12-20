import preview from '@abmex/storybook/preview';
import { CalendarNext } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.Next renders only inside a Calendar. Moves forward one month.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/Next',
  component: CalendarNext,
  args: { 'aria-label': 'Next month', children: '›', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next {...args} />
      </div>
      <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
