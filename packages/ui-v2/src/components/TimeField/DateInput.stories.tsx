import preview from '@abmex/storybook/preview';
import { TimeFieldInput } from '../../contract/__tests__/parts/TimeField';
import { DateInput } from '../DateInput/DateInput';
import { TimeField } from './TimeField';

// TimeField.Input renders only inside a TimeField. The editable segments; its child function renders each DateInput.Segment.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TimeField/DateInput',
  component: TimeFieldInput,
  args: { unstyled: false, children: (segment) => <DateInput.Segment segment={segment} /> },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <TimeField>
      <TimeField.Label>Meeting time</TimeField.Label>
      <TimeField.Input {...args}>{(segment) => <DateInput.Segment segment={segment} />}</TimeField.Input>
      <TimeField.Description>Type or use the arrow keys.</TimeField.Description>
      <TimeField.FieldError>Pick a time during office hours.</TimeField.FieldError>
    </TimeField>
  ),
});

export const Default = meta.story({});
