import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Calendar } from '../Calendar/Calendar';
import { DateInput } from '../DateInput/DateInput';
import { DatePicker } from './DatePicker';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/DatePicker',
  component: DatePicker,
  args: { isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { isInvalid: { control: 'boolean' }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <DatePicker {...args}>
      <DatePicker.Label>Check-in</DatePicker.Label>
      <DatePicker.Group>
        <DatePicker.Input>{(segment) => <DateInput.Segment segment={segment} />}</DatePicker.Input>
        <DatePicker.Button aria-label="Open calendar">▾</DatePicker.Button>
      </DatePicker.Group>
      <DatePicker.Popover>
        <DatePicker.Dialog>
          <DatePicker.Calendar>
            <div className="flex items-center gap-1">
              <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
              <Calendar.Heading />
              <Calendar.Next aria-label="Next month">›</Calendar.Next>
            </div>
            <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
          </DatePicker.Calendar>
        </DatePicker.Dialog>
      </DatePicker.Popover>
    </DatePicker>
  ),
});

export const Default = meta.story({});
