import preview from '@abmex/storybook/preview';
import { RadioGroupLabel } from '../../contract/__tests__/parts/RadioGroup';
import { RadioGroup } from './RadioGroup';

// RadioGroup.Label renders inside a RadioGroup and names it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RadioGroup/Label',
  component: RadioGroupLabel,
  args: { children: 'Billing' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <RadioGroup defaultValue="monthly">
      <RadioGroup.Label {...args} />
      <RadioGroup.Radio value="monthly">Monthly</RadioGroup.Radio>
      <RadioGroup.Radio value="yearly">Yearly</RadioGroup.Radio>
    </RadioGroup>
  ),
});

export const Default = meta.story({});
