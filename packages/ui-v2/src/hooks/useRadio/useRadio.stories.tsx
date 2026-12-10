import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { RadioGroupExample } from '../_harness/toggle';
import source from '../_harness/toggle.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useRadio',
  component: RadioGroupExample,
  args: { label: 'Favorite pet', orientation: 'vertical', isDisabled: false, onChange: fn() },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  render: (args) => <HookExample hook="useRadio"><RadioGroupExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useRadio` builds one radio of a radio group on a visually hidden native `<input type=\"radio\">`, selected when its `value` matches the group state. [React Aria docs](https://react-aria.adobe.com/RadioGroup/useRadioGroup)",
    partSource(source, 'Radio'),
  ),
});

export const Example = meta.story({});
