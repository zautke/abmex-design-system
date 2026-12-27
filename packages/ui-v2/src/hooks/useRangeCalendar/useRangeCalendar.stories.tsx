import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { RangeCalendar } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useRangeCalendar',
  component: RangeCalendar,
  args: { 'aria-label': 'Trip dates', defaultValue: { start: parseDate('2026-12-08'), end: parseDate('2026-12-15') }, showPickers: false, isDisabled: false, onChange: fn() },
  argTypes: { defaultValue: { control: false } },
  render: (args) => <HookExample hook="useRangeCalendar"><RangeCalendar {...args} /></HookExample>,
  parameters: hookParameters(
    "`useRangeCalendar` builds a calendar that selects a contiguous range of dates: press or drag from start to end, with the range highlighted as it is chosen. The state lives in `useRangeCalendarState`. [React Aria docs](https://react-aria.adobe.com/RangeCalendar/useRangeCalendar)",
    partSource(source, 'RangeCalendar'),
  ),
});

export const Example = meta.story({});
