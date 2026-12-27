import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TokenField } from '../_harness/token';
import source from '../_harness/token.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTokenField',
  component: TokenField,
  args: { label: 'Message', description: 'Tokens are atomic: the caret and Backspace treat each as one character.', allowsNewlines: false, isDisabled: false, isReadOnly: false, onChange: fn(), onSubmit: fn() },
  render: (args) => <HookExample hook="useTokenField"><TokenField {...args} /></HookExample>,
  parameters: hookParameters(
    "`useTokenField` builds an editable field of text and inline tokens on a `contenteditable` element: caret movement, deletion and undo that treat each token as one unit, copy and paste of tokens, and label and description wiring. The value lives in `useTokenFieldState` as a `TokenFieldValue`. [React Aria docs](https://react-aria.adobe.com/TokenField)",
    partSource(source, 'TokenField'),
  ),
});

export const Example = meta.story({});
