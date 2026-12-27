import preview from '@abmex/storybook/preview';
import { ColorFieldInput } from '../../contract/__tests__/parts/ColorField';
import { ColorField } from './ColorField';

// ColorField.Input renders only inside a ColorField, which parses and validates the colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorField/Input',
  component: ColorFieldInput,
  args: { placeholder: '#000000' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ColorField defaultValue="#2ed5b7" className="max-w-48">
      <ColorField.Label>Accent</ColorField.Label>
      <ColorField.Input {...args} />
      <ColorField.Description>Hex, for example #2ed5b7.</ColorField.Description>
    </ColorField>
  ),
});

export const Default = meta.story({});
