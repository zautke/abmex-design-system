import preview from '@abmex/storybook/preview';
import { TimeFieldLabel } from '../../contract/__tests__/parts/TimeField';
import { DateInput } from '../DateInput/DateInput';
import { TimeField } from './TimeField';

// TimeField.Label renders only inside a TimeField. It names the field.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TimeField/Label',
  component: TimeFieldLabel,
  args: { children: 'Meeting time' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TimeField>
      <TimeField.Label {...args} />
      <TimeField.Input>{(segment) => <DateInput.Segment segment={segment} />}</TimeField.Input>
      <TimeField.Description>Type or use the arrow keys.</TimeField.Description>
      <TimeField.FieldError>Pick a time during office hours.</TimeField.FieldError>
    </TimeField>
  ),
});

export const Default = meta.story({});
