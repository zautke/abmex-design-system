import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { RangeCalendar } from './RangeCalendar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/RangeCalendar',
  component: RangeCalendar,
  args: { 'aria-label': 'Trip dates', isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <RangeCalendar {...args}>
      <div className="flex items-center gap-1">
        <RangeCalendar.Previous aria-label="Previous month">‹</RangeCalendar.Previous>
        <RangeCalendar.Heading />
        <RangeCalendar.Next aria-label="Next month">›</RangeCalendar.Next>
      </div>
      <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
    </RangeCalendar>
  ),
});

export const Default = meta.story({});
