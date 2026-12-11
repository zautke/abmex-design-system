import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { Calendar } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCalendarHeading',
  component: Calendar,
  args: { 'aria-label': 'Event date', defaultValue: parseDate('2026-12-10'), showPickers: true, isDisabled: false, isReadOnly: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useCalendarHeading"><Calendar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCalendarHeading` returns the localized heading text for the visible month, or for a month offset from it in a multi-month calendar. [React Aria docs](https://react-aria.adobe.com/Calendar)",
    partSource(source, 'CalendarHeading'),
  ),
});

export const Example = meta.story({});
