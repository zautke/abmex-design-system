import preview from '@abmex/storybook/preview';
import { ColorFieldLabel } from '../../contract/__tests__/parts/ColorField';
import { ColorField } from './ColorField';

// ColorField.Label renders only inside a ColorField; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorField/Label',
  component: ColorFieldLabel,
  args: { children: 'Accent' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ColorField defaultValue="#2ed5b7" className="max-w-48">
      <ColorField.Label {...args} />
      <ColorField.Input />
      <ColorField.Description>Hex, for example #2ed5b7.</ColorField.Description>
    </ColorField>
  ),
});

export const Default = meta.story({});
