import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { TextField } from './TextField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/TextField',
  component: TextField,
  // isInvalid stays unset by default: an explicit `false` overrides RAC validation.
  args: { isDisabled: false, isRequired: false, isReadOnly: false, unstyled: false, onChange: fn() },
  argTypes: {
    isInvalid: { control: 'boolean' },
    value: { control: false },
    className: { control: false },
    style: { control: false },
    render: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <TextField {...args}>
      <TextField.Label>Email</TextField.Label>
      <TextField.Input placeholder="you@example.com" />
      <TextField.Description>We use it only to send receipts.</TextField.Description>
      <TextField.FieldError>Enter an email address.</TextField.FieldError>
    </TextField>
  ),
});

export const Default = meta.story({});
export const Invalid = meta.story({ args: { isInvalid: true } });
export const Disabled = meta.story({ args: { isDisabled: true } });
export const Unstyled = meta.story({ args: { unstyled: true } });

/** Second composition: multi-line, description first, live validation, value owned outside. */
export const MultilineValidated = meta.story({
  render: (args) => {
    const [value, setValue] = useState('');
    return (
      <TextField {...args} value={value} onChange={setValue} validationBehavior="aria" validate={(v) => (v.length >= 10 ? null : 'Write at least 10 characters.')}>
        <TextField.Label>Feedback</TextField.Label>
        <TextField.Description>{value.length} characters</TextField.Description>
        <TextField.TextArea rows={4} />
        <TextField.FieldError />
      </TextField>
    );
  },
});
