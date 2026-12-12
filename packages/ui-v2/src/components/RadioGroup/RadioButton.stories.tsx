import preview from '@abmex/storybook/preview';
import { RadioButton } from '../../contract/__tests__/parts/RadioGroup';
import { Text } from '../Text/Text';
import { RadioGroup } from './RadioGroup';

// RadioGroup.RadioButton renders only inside a RadioGroup.RadioField; the controls drive the second radio's label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RadioGroup/RadioButton',
  component: RadioButton,
  args: { children: 'Yearly' },
  argTypes: { children: { control: 'text' }, slotProps: { control: false }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <RadioGroup defaultValue="monthly">
      <RadioGroup.Label>Billing</RadioGroup.Label>
      <RadioGroup.RadioField value="monthly">
        <RadioGroup.RadioButton>Monthly</RadioGroup.RadioButton>
      </RadioGroup.RadioField>
      <RadioGroup.RadioField value="yearly">
        <RadioGroup.RadioButton {...args} />
        <Text slot="description" tone="muted" size="sm">Two months free.</Text>
      </RadioGroup.RadioField>
    </RadioGroup>
  ),
});

export const Default = meta.story({});
