import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ComboBox } from '../_harness/listbox';
import source from '../_harness/listbox.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useComboBox',
  component: ComboBox,
  args: { label: 'Favorite animal', menuTrigger: 'input', allowsCustomValue: false, isDisabled: false, onSelectionChange: fn(), onInputChange: fn() },
  argTypes: { menuTrigger: { control: 'inline-radio', options: ['input', 'focus', 'manual'] } },
  render: (args) => <HookExample hook="useComboBox"><ComboBox {...args} /></HookExample>,
  parameters: hookParameters(
    "`useComboBox` combines a text input with a filtered listbox popover: the `combobox` role, virtual focus through `aria-activedescendant`, open on type, focus or button press, and the button and listbox props. Filtering lives in `useComboBoxState`. [React Aria docs](https://react-aria.adobe.com/ComboBox/useComboBox)",
    partSource(source, 'ComboBox'),
  ),
});

export const Example = meta.story({});
