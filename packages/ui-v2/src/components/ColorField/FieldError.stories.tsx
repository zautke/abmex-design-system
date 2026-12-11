import preview from '@abmex/storybook/preview';
import { ColorFieldFieldError } from '../../contract/__tests__/parts/ColorField';
import { ColorField } from './ColorField';

// ColorField.FieldError renders only inside a ColorField, and only while it is invalid (here forced invalid).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorField/FieldError',
  component: ColorFieldFieldError,
  args: { children: 'Enter a hex colour.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ColorField defaultValue="#2ed5b7" isInvalid className="max-w-48">
      <ColorField.Label>Accent</ColorField.Label>
      <ColorField.Input />
      <ColorField.Description>Hex, for example #2ed5b7.</ColorField.Description>
      <ColorField.FieldError {...args} />
    </ColorField>
  ),
});

export const Default = meta.story({});
