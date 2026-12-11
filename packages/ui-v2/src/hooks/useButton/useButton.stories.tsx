import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '../_harness/button';
import source from '../_harness/button.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useButton',
  component: Button,
  args: { children: 'Save', isDisabled: false, onPress: fn() },
  argTypes: { children: { control: 'text' }, buttonRef: { table: { disable: true } } },
  render: (args) => <HookExample hook="useButton"><Button {...args} /></HookExample>,
  parameters: hookParameters(
    '`useButton` gives any element button behaviour: press events that work the same for mouse, touch, pen, keyboard and screen readers, the `button` role when the element is not a native button, and disabled handling. [React Aria docs](https://react-aria.adobe.com/Button/useButton)',
    partSource(source, 'Button'),
  ),
});

export const Example = meta.story({});
