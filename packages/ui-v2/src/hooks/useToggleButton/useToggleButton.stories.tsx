import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ToggleButton } from '../_harness/button';
import source from '../_harness/button.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useToggleButton',
  component: ToggleButton,
  args: { children: 'Pin', defaultSelected: false, isDisabled: false, onChange: fn() },
  argTypes: { children: { control: 'text' } },
  render: (args) => <HookExample hook="useToggleButton"><ToggleButton {...args} /></HookExample>,
  parameters: hookParameters(
    '`useToggleButton` builds a button that switches between selected and not selected, announced through `aria-pressed`. Its state comes from `useToggleState` (React Stately). [React Aria docs](https://react-aria.adobe.com/ToggleButton/useToggleButton)',
    partSource(source, 'ToggleButton'),
  ),
});

export const Example = meta.story({});
