import preview from '@abmex/storybook/preview';
import { TextFieldFieldError } from '../../contract/__tests__/parts/TextField';
import { TextField } from './TextField';

// TextField.FieldError renders only inside a TextField, and only while it is invalid (here forced invalid).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TextField/FieldError',
  component: TextFieldFieldError,
  args: { children: 'Enter an email address.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TextField isInvalid>
      <TextField.Label>Email</TextField.Label>
      <TextField.Input placeholder="you@example.com" />
      <TextField.Description>We use it only to send receipts.</TextField.Description>
      <TextField.FieldError {...args} />
    </TextField>
  ),
});

export const Default = meta.story({});
