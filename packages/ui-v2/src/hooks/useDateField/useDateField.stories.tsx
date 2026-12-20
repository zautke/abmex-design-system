import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { parseDate } from '@internationalized/date';
import { DateField } from '../_harness/date';
import source from '../_harness/date.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDateField',
  component: DateField,
  args: { label: 'Event date', defaultValue: parseDate('2026-12-10'), granularity: 'day', isDisabled: false, isReadOnly: false, isRequired: false, onChange: fn() },
  argTypes: { granularity: { control: 'inline-radio', options: ['day', 'hour', 'minute', 'second'] }, defaultValue: { control: false } },
  render: (args) => <HookExample hook="useDateField"><DateField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useDateField` builds a date field of editable segments in the locale's order: its `group` role, label, description and validation. [React Aria docs](https://react-aria.adobe.com/DateField/useDateField)",
    partSource(source, 'DateField'),
  ),
});

export const Example = meta.story({});
