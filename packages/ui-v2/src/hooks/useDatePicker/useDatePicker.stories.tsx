import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { DatePicker } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDatePicker',
  component: DatePicker,
  args: { label: 'Event date', defaultValue: parseDate('2026-12-10'), granularity: 'day', isDisabled: false, isReadOnly: false, isRequired: false, onChange: fn() },
  argTypes: { granularity: { control: 'inline-radio', options: ['day', 'hour', 'minute', 'second'] }, defaultValue: { control: false } },
  render: (args) => <HookExample hook="useDatePicker"><DatePicker {...args} /></HookExample>,
  parameters: hookParameters(
    "`useDatePicker` combines a date field with a button that opens a calendar in a popover dialog: the group, label, field, button, dialog and calendar props. The state lives in `useDatePickerState`. [React Aria docs](https://react-aria.adobe.com/DatePicker/useDatePicker)",
    partSource(source, 'DatePicker'),
  ),
});

export const Example = meta.story({});
