import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { Calendar } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCalendarMonthPicker',
  component: Calendar,
  args: { 'aria-label': 'Event date', defaultValue: parseDate('2026-12-10'), showPickers: true, isDisabled: false, isReadOnly: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useCalendarMonthPicker"><Calendar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCalendarMonthPicker` returns the localized months of the visible year, the current one and a change handler, to feed a select that jumps the calendar to a month. [React Aria docs](https://react-aria.adobe.com/Calendar)",
    partSource(source, 'MonthPicker'),
  ),
});

export const Example = meta.story({});
