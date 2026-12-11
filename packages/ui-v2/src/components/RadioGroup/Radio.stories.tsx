import preview from '@abmex/storybook/preview';
import { RadioGroupRadio } from '../../contract/__tests__/parts/RadioGroup';
import { RadioGroup } from './RadioGroup';

// RadioGroup.Radio renders only inside a RadioGroup; the controls drive the second radio.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RadioGroup/Radio',
  component: RadioGroupRadio,
  args: { value: 'yearly', children: 'Yearly', isDisabled: false },
  argTypes: { slotProps: { control: false }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <RadioGroup defaultValue="monthly">
      <RadioGroup.Label>Billing</RadioGroup.Label>
      <RadioGroup.Radio value="monthly">Monthly</RadioGroup.Radio>
      <RadioGroup.Radio {...args} />
    </RadioGroup>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
