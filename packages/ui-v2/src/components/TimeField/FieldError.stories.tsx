import preview from '@abmex/storybook/preview';
import { TimeFieldFieldError } from '../../contract/__tests__/parts/TimeField';
import { DateInput } from '../DateInput/DateInput';
import { TimeField } from './TimeField';

// TimeField.FieldError renders only inside a TimeField. It shows while the field is invalid (`isInvalid` here).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TimeField/FieldError',
  component: TimeFieldFieldError,
  args: { children: 'Pick a time during office hours.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TimeField isInvalid>
      <TimeField.Label>Meeting time</TimeField.Label>
      <TimeField.Input>{(segment) => <DateInput.Segment segment={segment} />}</TimeField.Input>
      <TimeField.Description>Type or use the arrow keys.</TimeField.Description>
      <TimeField.FieldError {...args} />
    </TimeField>
  ),
});

export const Default = meta.story({});
