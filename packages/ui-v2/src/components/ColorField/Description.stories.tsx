import preview from '@abmex/storybook/preview';
import { ColorFieldDescription } from '../../contract/__tests__/parts/ColorField';
import { ColorField } from './ColorField';

// ColorField.Description renders only inside a ColorField, which describes the input by it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorField/Description',
  component: ColorFieldDescription,
  args: { children: 'Hex, for example #2ed5b7.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ColorField defaultValue="#2ed5b7" className="max-w-48">
      <ColorField.Label>Accent</ColorField.Label>
      <ColorField.Input />
      <ColorField.Description {...args} />
    </ColorField>
  ),
});

export const Default = meta.story({});
