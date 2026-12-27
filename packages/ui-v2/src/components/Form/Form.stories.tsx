import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { TextField } from '../TextField/TextField';
import { Form } from './Form';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Form',
  component: Form,
  args: {"unstyled": false},
  argTypes: {
    className: { control: false },
    style: { control: false },
  },
  render: (args) => (
    <Form {...args} onSubmit={(e) => e.preventDefault()} className="max-w-80">
      <TextField name="email" type="email" isRequired>
        <TextField.Label>Email</TextField.Label>
        <TextField.Input />
        <TextField.FieldError />
      </TextField>
      <Button type="submit">Subscribe</Button>
    </Form>
  ),
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
