import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { Calendar } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCalendarCell',
  component: Calendar,
  args: { 'aria-label': 'Event date', defaultValue: parseDate('2026-12-10'), showPickers: true, isDisabled: false, isReadOnly: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useCalendarCell"><Calendar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCalendarCell` builds one day of a calendar grid: selection on press, the formatted date and its full accessible label, and the selected, disabled, unavailable and outside-month states. [React Aria docs](https://react-aria.adobe.com/Calendar/useCalendar)",
    partSource(source, 'CalendarCell'),
  ),
});

export const Example = meta.story({});
