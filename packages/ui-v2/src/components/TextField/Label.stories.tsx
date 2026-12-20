import preview from '@abmex/storybook/preview';
import { TextFieldLabel } from '../../contract/__tests__/parts/TextField';
import { TextField } from './TextField';

// TextField.Label renders only inside a TextField; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TextField/Label',
  component: TextFieldLabel,
  args: { children: 'Email' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TextField>
      <TextField.Label {...args} />
      <TextField.Input placeholder="you@example.com" />
      <TextField.Description>We use it only to send receipts.</TextField.Description>
      <TextField.FieldError>Enter an email address.</TextField.FieldError>
    </TextField>
  ),
});

export const Default = meta.story({});
