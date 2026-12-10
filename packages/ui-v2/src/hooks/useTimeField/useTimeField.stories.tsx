import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Time } from '@internationalized/date';
import { TimeField } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTimeField',
  component: TimeField,
  args: { label: 'Event time', defaultValue: new Time(9, 45), granularity: 'minute', hourCycle: 12, isDisabled: false, onChange: fn() },
  argTypes: { granularity: { control: 'inline-radio', options: ['hour', 'minute', 'second'] }, hourCycle: { control: 'inline-radio', options: [12, 24] }, defaultValue: { control: false } },
  render: (args) => <HookExample hook="useTimeField"><TimeField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTimeField` builds a time field of editable hour, minute, second and day-period segments in the locale's format. [React Aria docs](https://react-aria.adobe.com/TimeField/useTimeField)",
    partSource(source, 'TimeField'),
  ),
});

export const Example = meta.story({});
