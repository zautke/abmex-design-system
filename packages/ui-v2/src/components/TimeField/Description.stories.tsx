import preview from '@abmex/storybook/preview';
import { TimeFieldDescription } from '../../contract/__tests__/parts/TimeField';
import { DateInput } from '../DateInput/DateInput';
import { TimeField } from './TimeField';

// TimeField.Description renders only inside a TimeField. Help text linked to the input.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TimeField/Description',
  component: TimeFieldDescription,
  args: { children: 'Type or use the arrow keys.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TimeField>
      <TimeField.Label>Meeting time</TimeField.Label>
      <TimeField.Input>{(segment) => <DateInput.Segment segment={segment} />}</TimeField.Input>
      <TimeField.Description {...args} />
      <TimeField.FieldError>Pick a time during office hours.</TimeField.FieldError>
    </TimeField>
  ),
});

export const Default = meta.story({});
