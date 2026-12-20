import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { Calendar } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCalendarGrid',
  component: Calendar,
  args: { 'aria-label': 'Event date', defaultValue: parseDate('2026-12-10'), showPickers: true, isDisabled: false, isReadOnly: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useCalendarGrid"><Calendar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCalendarGrid` builds the `grid` of one month: localized weekday headers, the number of weeks, and arrow-key, Page Up/Down and Home/End navigation between days. [React Aria docs](https://react-aria.adobe.com/Calendar/useCalendar)",
    partSource(source, 'CalendarGrid'),
  ),
});

export const Example = meta.story({});
