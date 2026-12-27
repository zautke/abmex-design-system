import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { DateInput } from '../DateInput/DateInput';
import { TimeField } from './TimeField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/TimeField',
  component: TimeField,
  args: { isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { hourCycle: { control: 'inline-radio', options: [12, 24] }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <TimeField {...args}>
      <TimeField.Label>Meeting time</TimeField.Label>
      <TimeField.Input>{(segment) => <DateInput.Segment segment={segment} />}</TimeField.Input>
    </TimeField>
  ),
});

export const Default = meta.story({});
