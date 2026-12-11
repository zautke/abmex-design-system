import preview from '@abmex/storybook/preview';
import { TextFieldDescription } from '../../contract/__tests__/parts/TextField';
import { TextField } from './TextField';

// TextField.Description renders only inside a TextField, which describes the input by it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TextField/Description',
  component: TextFieldDescription,
  args: { children: 'We use it only to send receipts.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TextField>
      <TextField.Label>Email</TextField.Label>
      <TextField.Input placeholder="you@example.com" />
      <TextField.Description {...args} />
      <TextField.FieldError>Enter an email address.</TextField.FieldError>
    </TextField>
  ),
});

export const Default = meta.story({});
