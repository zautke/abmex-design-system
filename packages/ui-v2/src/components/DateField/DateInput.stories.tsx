import preview from '@abmex/storybook/preview';
import { DateFieldInput } from '../../contract/__tests__/parts/DateField';
import { DateInput } from '../DateInput/DateInput';
import { DateField } from './DateField';

// DateField.Input renders only inside a DateField. The editable segments; its child function renders each DateInput.Segment.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateField/DateInput',
  component: DateFieldInput,
  args: { unstyled: false, children: (segment) => <DateInput.Segment segment={segment} /> },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <DateField>
      <DateField.Label>Due date</DateField.Label>
      <DateField.Input {...args}>{(segment) => <DateInput.Segment segment={segment} />}</DateField.Input>
      <DateField.Description>Type or use the arrow keys.</DateField.Description>
      <DateField.FieldError>Enter a date in the next year.</DateField.FieldError>
    </DateField>
  ),
});

export const Default = meta.story({});
