import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { RadioGroup } from './RadioGroup';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/RadioGroup',
  component: RadioGroup,
  args: { defaultValue: 'monthly', orientation: 'vertical', isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] }, isInvalid: { control: 'boolean' }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <RadioGroup {...args}>
      <RadioGroup.Label>Billing</RadioGroup.Label>
      <RadioGroup.Radio value="monthly">Monthly</RadioGroup.Radio>
      <RadioGroup.Radio value="yearly">Yearly</RadioGroup.Radio>
      <RadioGroup.Radio value="never" isDisabled>Lifetime (sold out)</RadioGroup.Radio>
      <RadioGroup.Description>Change at the end of any period.</RadioGroup.Description>
    </RadioGroup>
  ),
});

export const Default = meta.story({});
export const Horizontal = meta.story({ args: { orientation: 'horizontal' } });
