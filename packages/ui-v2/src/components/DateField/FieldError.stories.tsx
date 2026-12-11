import preview from '@abmex/storybook/preview';
import { DateFieldFieldError } from '../../contract/__tests__/parts/DateField';
import { DateInput } from '../DateInput/DateInput';
import { DateField } from './DateField';

// DateField.FieldError renders only inside a DateField. It shows while the field is invalid (`isInvalid` here).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateField/FieldError',
  component: DateFieldFieldError,
  args: { children: 'Enter a date in the next year.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <DateField isInvalid>
      <DateField.Label>Due date</DateField.Label>
      <DateField.Input>{(segment) => <DateInput.Segment segment={segment} />}</DateField.Input>
      <DateField.Description>Type or use the arrow keys.</DateField.Description>
      <DateField.FieldError {...args} />
    </DateField>
  ),
});

export const Default = meta.story({});
