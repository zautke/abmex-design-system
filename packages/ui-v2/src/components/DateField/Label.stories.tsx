import preview from '@abmex/storybook/preview';
import { DateFieldLabel } from '../../contract/__tests__/parts/DateField';
import { DateInput } from '../DateInput/DateInput';
import { DateField } from './DateField';

// DateField.Label renders only inside a DateField. It names the field.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateField/Label',
  component: DateFieldLabel,
  args: { children: 'Due date' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <DateField>
      <DateField.Label {...args} />
      <DateField.Input>{(segment) => <DateInput.Segment segment={segment} />}</DateField.Input>
      <DateField.Description>Type or use the arrow keys.</DateField.Description>
      <DateField.FieldError>Enter a date in the next year.</DateField.FieldError>
    </DateField>
  ),
});

export const Default = meta.story({});
