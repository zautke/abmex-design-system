import preview from '@abmex/storybook/preview';
import { DateRangePickerGroup } from '../../contract/__tests__/parts/DateRangePicker';
import { DateInput } from '../DateInput/DateInput';
import { RangeCalendar } from '../RangeCalendar/RangeCalendar';
import { DateRangePicker } from './DateRangePicker';

// DateRangePicker.Group renders only inside a DateRangePicker. The field row holding the inputs and the Button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateRangePicker/Group',
  component: DateRangePickerGroup,
  args: { isDisabled: false, isInvalid: false },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <DateRangePicker>
      <DateRangePicker.Label>Stay</DateRangePicker.Label>
      <DateRangePicker.Group {...args}>
        <DateRangePicker.Start>{(segment) => <DateInput.Segment segment={segment} />}</DateRangePicker.Start>
        <span aria-hidden="true">–</span>
        <DateRangePicker.End>{(segment) => <DateInput.Segment segment={segment} />}</DateRangePicker.End>
        <DateRangePicker.Button aria-label="Open calendar">▾</DateRangePicker.Button>
      </DateRangePicker.Group>
      <DateRangePicker.Description>Type a date or open the calendar.</DateRangePicker.Description>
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
