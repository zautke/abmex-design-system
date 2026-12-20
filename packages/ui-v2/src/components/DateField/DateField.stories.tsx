import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { DateInput } from '../DateInput/DateInput';
import { DateField } from './DateField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateField',
  component: DateField,
  args: { granularity: 'day', isDisabled: false, isRequired: false, unstyled: false, onChange: fn() },
  argTypes: { granularity: { control: 'inline-radio', options: ['day', 'hour', 'minute', 'second'] }, isInvalid: { control: 'boolean' }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <DateField {...args}>
      <DateField.Label>Due date</DateField.Label>
      <DateField.Input>{(segment) => <DateInput.Segment segment={segment} />}</DateField.Input>
      <DateField.Description>Type or use the arrow keys.</DateField.Description>
    </DateField>
  ),
});

export const Default = meta.story({});
