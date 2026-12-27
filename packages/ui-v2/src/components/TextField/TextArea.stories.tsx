import preview from '@abmex/storybook/preview';
import { TextFieldTextArea } from '../../contract/__tests__/parts/TextField';
import { TextField } from './TextField';

// TextField.TextArea renders only inside a TextField, in place of TextField.Input.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TextField/TextArea',
  component: TextFieldTextArea,
  args: { rows: 4, placeholder: 'What went well?' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TextField>
      <TextField.Label>Feedback</TextField.Label>
      <TextField.TextArea {...args} />
      <TextField.Description>Plain text; line breaks are kept.</TextField.Description>
      <TextField.FieldError>Write some feedback.</TextField.FieldError>
    </TextField>
  ),
});

export const Default = meta.story({});
