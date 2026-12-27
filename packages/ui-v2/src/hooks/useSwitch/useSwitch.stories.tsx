import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Switch } from '../_harness/toggle';
import source from '../_harness/toggle.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSwitch',
  component: Switch,
  args: { children: 'Wi-Fi', defaultSelected: true, isDisabled: false, isReadOnly: false, onChange: fn() },
  argTypes: { children: { control: 'text' } },
  render: (args) => <HookExample hook="useSwitch"><Switch {...args} /></HookExample>,
  parameters: hookParameters(
    "`useSwitch` builds an on/off switch on a visually hidden native checkbox with the `switch` role, so assistive technology announces on and off rather than checked. [React Aria docs](https://react-aria.adobe.com/Switch/useSwitch)",
    partSource(source, 'Switch'),
  ),
});

export const Example = meta.story({});
