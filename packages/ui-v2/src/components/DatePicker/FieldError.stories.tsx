import preview from '@abmex/storybook/preview';
import { DatePickerFieldError } from '../../contract/__tests__/parts/DatePicker';
import { DateInput } from '../DateInput/DateInput';
import { Calendar } from '../Calendar/Calendar';
import { DatePicker } from './DatePicker';

// DatePicker.FieldError renders only inside a DatePicker. It shows while the picker is invalid (`isInvalid` here).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DatePicker/FieldError',
  component: DatePickerFieldError,
  args: { children: 'Choose a check-in date.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <DatePicker isInvalid>
      <DatePicker.Label>Check-in</DatePicker.Label>
      <DatePicker.Group>
        <DatePicker.Input>{(segment) => <DateInput.Segment segment={segment} />}</DatePicker.Input>
        <DatePicker.Button aria-label="Open calendar">▾</DatePicker.Button>
      </DatePicker.Group>
      <DatePicker.Description>Type a date or open the calendar.</DatePicker.Description>
      <DatePicker.FieldError {...args} />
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
