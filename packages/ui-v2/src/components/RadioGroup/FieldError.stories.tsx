import preview from '@abmex/storybook/preview';
import { RadioGroupFieldError } from '../../contract/__tests__/parts/RadioGroup';
import { RadioGroup } from './RadioGroup';

// RadioGroup.FieldError renders inside a RadioGroup and shows while the group is invalid.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RadioGroup/FieldError',
  component: RadioGroupFieldError,
  args: { children: 'Choose a billing period.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <RadioGroup isInvalid>
      <RadioGroup.Label>Billing</RadioGroup.Label>
      <RadioGroup.Radio value="monthly">Monthly</RadioGroup.Radio>
      <RadioGroup.Radio value="yearly">Yearly</RadioGroup.Radio>
      <RadioGroup.FieldError {...args} />
    </RadioGroup>
  ),
});

export const Default = meta.story({});
