import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorField } from './ColorField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorField',
  component: ColorField,
  args: { defaultValue: '#2ed5b7', isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { isInvalid: { control: 'boolean' }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ColorField {...args} className="max-w-48">
      <ColorField.Label>Accent</ColorField.Label>
      <ColorField.Input />
      <ColorField.Description>Hex, for example #2ed5b7.</ColorField.Description>
    </ColorField>
  ),
});

export const Default = meta.story({});
