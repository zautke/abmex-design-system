import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { Calendar } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCalendarYearPicker',
  component: Calendar,
  args: { 'aria-label': 'Event date', defaultValue: parseDate('2026-12-10'), showPickers: true, isDisabled: false, isReadOnly: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useCalendarYearPicker"><Calendar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCalendarYearPicker` returns a window of localized years around the visible one, the current one and a change handler, to feed a select that jumps the calendar to a year. [React Aria docs](https://react-aria.adobe.com/Calendar)",
    partSource(source, 'YearPicker'),
  ),
});

export const Example = meta.story({});
