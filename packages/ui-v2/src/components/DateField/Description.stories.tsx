import preview from '@abmex/storybook/preview';
import { DateFieldDescription } from '../../contract/__tests__/parts/DateField';
import { DateInput } from '../DateInput/DateInput';
import { DateField } from './DateField';

// DateField.Description renders only inside a DateField. Help text linked to the input.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateField/Description',
  component: DateFieldDescription,
  args: { children: 'Type or use the arrow keys.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <DateField>
      <DateField.Label>Due date</DateField.Label>
      <DateField.Input>{(segment) => <DateInput.Segment segment={segment} />}</DateField.Input>
      <DateField.Description {...args} />
      <DateField.FieldError>Enter a date in the next year.</DateField.FieldError>
    </DateField>
  ),
});

export const Default = meta.story({});
