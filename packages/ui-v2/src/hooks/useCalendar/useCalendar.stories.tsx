import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { Calendar } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCalendar',
  component: Calendar,
  args: { 'aria-label': 'Event date', defaultValue: parseDate('2026-12-10'), showPickers: true, isDisabled: false, isReadOnly: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useCalendar"><Calendar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useCalendar` builds a calendar `application`: its label, the previous and next buttons, and announcements when the visible month changes. Dates and selection live in `useCalendarState`. [React Aria docs](https://react-aria.adobe.com/Calendar/useCalendar)",
    partSource(source, 'Calendar'),
  ),
});

export const Example = meta.story({});
