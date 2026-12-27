import preview from '@abmex/storybook/preview';
import { Input } from '../Input/Input';
import { Label } from '../Label/Label';
import { FieldError } from './FieldError';
import { TextField as RACTextField } from 'react-aria-components/TextField';

/** FieldError renders only inside an invalid field; here inside plain RAC TextField to show it consumes RAC context. */
const meta = preview.meta({
  title: 'ABMEX/UI-v2/FieldError',
  component: FieldError,
  args: { children: 'Enter an email address.', unstyled: false },
  argTypes: { children: { control: 'text' }, className: { control: false }, style: { control: false } },
  render: (args) => (
    <RACTextField isInvalid style={{ display: 'grid', gap: 'calc(var(--spacing) * 1)' }}>
      <Label>Email</Label>
      <Input />
      <FieldError {...args} />
    </RACTextField>
  ),
});

export const InsideAnInvalidField = meta.story({});
