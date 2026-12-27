import preview from '@abmex/storybook/preview';
import { DatePickerButton } from '../../contract/__tests__/parts/DatePicker';
import { DateInput } from '../DateInput/DateInput';
import { Calendar } from '../Calendar/Calendar';
import { DatePicker } from './DatePicker';

// DatePicker.Button renders only inside a DatePicker. It opens the calendar.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DatePicker/Button',
  component: DatePickerButton,
  args: { 'aria-label': 'Open calendar', children: '▾', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost'] } },
  render: (args) => (
    <DatePicker>
      <DatePicker.Label>Check-in</DatePicker.Label>
      <DatePicker.Group>
        <DatePicker.Input>{(segment) => <DateInput.Segment segment={segment} />}</DatePicker.Input>
        <DatePicker.Button {...args} />
      </DatePicker.Group>
      <DatePicker.Description>Type a date or open the calendar.</DatePicker.Description>
      <DatePicker.FieldError>Choose a check-in date.</DatePicker.FieldError>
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
