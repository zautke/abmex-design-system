import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TokenField } from '../_harness/token';
import source from '../_harness/token.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useToken',
  component: TokenField,
  args: { label: 'Message', description: 'Tokens are atomic: the caret and Backspace treat each as one character.', allowsNewlines: false, isDisabled: false, isReadOnly: false, onChange: fn(), onSubmit: fn() },
  render: (args) => <HookExample hook="useToken"><TokenField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useToken` marks one inline token of a token field as an atomic, non-editable unit and reports whether the text selection covers it. [React Aria docs](https://react-aria.adobe.com/TokenField)",
    partSource(source, 'Token'),
  ),
});

export const Example = meta.story({});
