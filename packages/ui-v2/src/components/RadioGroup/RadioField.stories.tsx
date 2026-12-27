import preview from '@abmex/storybook/preview';
import { RadioField } from '../../contract/__tests__/parts/RadioGroup';
import { Text } from '../Text/Text';
import { RadioGroup } from './RadioGroup';

// RadioGroup.RadioField renders only inside a RadioGroup; the controls drive the second radio.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/RadioGroup/RadioField',
  component: RadioField,
  args: { value: 'yearly', isDisabled: false },
  argTypes: { children: { control: false }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <RadioGroup defaultValue="monthly">
      <RadioGroup.Label>Billing</RadioGroup.Label>
      <RadioGroup.RadioField value="monthly">
        <RadioGroup.RadioButton>Monthly</RadioGroup.RadioButton>
        <Text slot="description" tone="muted" size="sm">Cancel at any time.</Text>
      </RadioGroup.RadioField>
      <RadioGroup.RadioField {...args}>
        <RadioGroup.RadioButton>Yearly</RadioGroup.RadioButton>
        <Text slot="description" tone="muted" size="sm">Two months free.</Text>
      </RadioGroup.RadioField>
    </RadioGroup>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
