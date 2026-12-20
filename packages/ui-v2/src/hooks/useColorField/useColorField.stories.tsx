import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorField } from '../_harness/color';
import source from '../_harness/color.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useColorField',
  component: ColorField,
  args: { label: 'Color', defaultValue: '#7f007f', isDisabled: false, isReadOnly: false, onChange: fn() },
  render: (args) => <HookExample hook="useColorField"><ColorField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useColorField` builds a text field for a hex color: parsing on commit, arrow keys and the wheel to step the value, and validation. [React Aria docs](https://react-aria.adobe.com/ColorField/useColorField)",
    partSource(source, 'ColorField'),
  ),
});

export const Example = meta.story({});
