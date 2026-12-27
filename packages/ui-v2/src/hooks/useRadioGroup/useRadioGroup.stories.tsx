import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { RadioGroupExample } from '../_harness/toggle';
import source from '../_harness/toggle.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useRadioGroup',
  component: RadioGroupExample,
  args: { label: 'Favorite pet', orientation: 'vertical', isDisabled: false, isReadOnly: false, isRequired: false, onChange: fn() },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  render: (args) => <HookExample hook="useRadioGroup"><RadioGroupExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useRadioGroup` builds the `radiogroup` that owns a set of radios: its label, arrow-key movement and roving focus between radios, and validation; the selected value lives in `useRadioGroupState`. [React Aria docs](https://react-aria.adobe.com/RadioGroup/useRadioGroup)",
    partSource(source, 'RadioGroup'),
  ),
});

export const Example = meta.story({});
