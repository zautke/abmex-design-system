import preview from '@abmex/storybook/preview';
import { DateRangePickerDescription } from '../../contract/__tests__/parts/DateRangePicker';
import { DateInput } from '../DateInput/DateInput';
import { RangeCalendar } from '../RangeCalendar/RangeCalendar';
import { DateRangePicker } from './DateRangePicker';

// DateRangePicker.Description renders only inside a DateRangePicker. Help text linked to the inputs.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateRangePicker/Description',
  component: DateRangePickerDescription,
  args: { children: 'Type a date or open the calendar.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <DateRangePicker>
      <DateRangePicker.Label>Stay</DateRangePicker.Label>
      <DateRangePicker.Group>
        <DateRangePicker.Start>{(segment) => <DateInput.Segment segment={segment} />}</DateRangePicker.Start>
        <span aria-hidden="true">–</span>
        <DateRangePicker.End>{(segment) => <DateInput.Segment segment={segment} />}</DateRangePicker.End>
        <DateRangePicker.Button aria-label="Open calendar">▾</DateRangePicker.Button>
      </DateRangePicker.Group>
      <DateRangePicker.Description {...args} />
      <DateRangePicker.FieldError>Choose the nights of your stay.</DateRangePicker.FieldError>
      <DateRangePicker.Popover>
        <DateRangePicker.Dialog>
          <DateRangePicker.RangeCalendar>
            <div className="flex items-center gap-1">
              <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
              <RangeCalendar.Heading />
              <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
            </div>
            <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
          </DateRangePicker.RangeCalendar>
        </DateRangePicker.Dialog>
      </DateRangePicker.Popover>
    </DateRangePicker>
  ),
});

export const Default = meta.story({});
