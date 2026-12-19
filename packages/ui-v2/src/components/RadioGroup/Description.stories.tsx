import preview from '@abmex/storybook/preview';
import { RadioGroupDescription } from '../../contract/__tests__/parts/RadioGroup';
import { RadioGroup } from './RadioGroup';

// RadioGroup.Description renders inside a RadioGroup, which it describes.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RadioGroup/Description',
  component: RadioGroupDescription,
  args: { children: 'Change at the end of any period.', tone: 'muted', size: 'sm' },
  argTypes: { tone: { control: 'inline-radio', options: ['inherit', 'muted', 'strong'] }, size: { control: 'inline-radio', options: ['inherit', 'sm', 'md', 'lg'] }, className: { control: false }, style: { control: false } },
  render: (args) => (
    <RadioGroup defaultValue="monthly">
      <RadioGroup.Label>Billing</RadioGroup.Label>
      <RadioGroup.Radio value="monthly">Monthly</RadioGroup.Radio>
      <RadioGroup.Radio value="yearly">Yearly</RadioGroup.Radio>
      <RadioGroup.Description {...args} />
    </RadioGroup>
  ),
});

export const Default = meta.story({});
