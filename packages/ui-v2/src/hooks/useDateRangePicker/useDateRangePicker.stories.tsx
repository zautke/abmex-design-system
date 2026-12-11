import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { DateRangePicker } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDateRangePicker',
  component: DateRangePicker,
  args: { label: 'Trip dates', defaultValue: { start: parseDate('2026-12-08'), end: parseDate('2026-12-15') }, isDisabled: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useDateRangePicker"><DateRangePicker {...args} /></HookExample>,
  parameters: hookParameters(
    "`useDateRangePicker` combines start and end date fields with a button that opens a range calendar in a popover dialog. The state lives in `useDateRangePickerState`. [React Aria docs](https://react-aria.adobe.com/DateRangePicker/useDateRangePicker)",
    partSource(source, 'DateRangePicker'),
  ),
});

export const Example = meta.story({});
