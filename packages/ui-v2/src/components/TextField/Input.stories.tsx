import preview from '@abmex/storybook/preview';
import { TextFieldInput } from '../../contract/__tests__/parts/TextField';
import { TextField } from './TextField';

// TextField.Input renders only inside a TextField, which owns its value and validation.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TextField/Input',
  component: TextFieldInput,
  args: { placeholder: 'you@example.com', type: 'email' },
  argTypes: { className: { control: false }, style: { control: false }, type: { control: 'select', options: ['text', 'email', 'password', 'tel', 'url'] } },
  render: (args) => (
    <TextField>
      <TextField.Label>Email</TextField.Label>
      <TextField.Input {...args} />
      <TextField.Description>We use it only to send receipts.</TextField.Description>
      <TextField.FieldError>Enter an email address.</TextField.FieldError>
    </TextField>
  ),
});

export const Default = meta.story({});
