import preview from '@abmex/storybook/preview';
import { CalendarHeading } from '../../contract/__tests__/parts/Calendar';
import { Calendar } from './Calendar';

// Calendar.Heading renders only inside a Calendar. The visible month; `level` sets its heading level.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar/CalendarHeading',
  component: CalendarHeading,
  args: { level: 2 },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Calendar aria-label="Appointment date">
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading {...args} />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
