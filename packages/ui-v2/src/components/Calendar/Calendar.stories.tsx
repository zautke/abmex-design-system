import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Calendar } from './Calendar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Calendar',
  component: Calendar,
  args: { 'aria-label': 'Appointment date', isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Calendar {...args}>
      <div className="flex items-center gap-1">
        <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next aria-label="Next month">›</Calendar.Next>
      </div>
      <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
    </Calendar>
  ),
});

export const Default = meta.story({});
