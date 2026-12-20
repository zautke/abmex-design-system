import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TextField } from '../_harness/field';
import source from '../_harness/field.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTextField',
  component: TextField,
  args: { label: 'Email', description: 'We never share it.', type: 'email', isRequired: false, isDisabled: false, isReadOnly: false, validationBehavior: 'aria', onChange: fn() },
  argTypes: { type: { control: 'select', options: ['text', 'email', 'password', 'search', 'tel', 'url'] }, validationBehavior: { control: 'inline-radio', options: ['aria', 'native'] } },
  render: (args) => <HookExample hook="useTextField"><TextField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTextField` connects a text input or textarea to its label, description and error message, and handles native and ARIA validation. [React Aria docs](https://react-aria.adobe.com/TextField/useTextField)",
    partSource(source, 'TextField'),
  ),
});

export const Example = meta.story({});
