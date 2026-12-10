import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Disclosure } from '../_harness/overlay';
import source from '../_harness/overlay.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDisclosure',
  component: Disclosure,
  args: { title: 'System requirements', children: 'Details about system requirements here.', defaultExpanded: false, isDisabled: false, onExpandedChange: fn() },
  argTypes: { children: { control: 'text' } },
  render: (args) => <HookExample hook="useDisclosure"><Disclosure {...args} /></HookExample>,
  parameters: hookParameters(
    "`useDisclosure` wires a button to the panel it shows and hides: `aria-expanded`, `aria-controls`, and a panel that stays findable with the browser's find-in-page while closed. [React Aria docs](https://react-aria.adobe.com/Disclosure/useDisclosure)",
    partSource(source, 'Disclosure'),
  ),
});

export const Example = meta.story({});
