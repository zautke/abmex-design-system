import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TokenFieldValue } from 'react-aria-components/TokenField';
import { TokenFieldInput } from '../../contract/__tests__/parts/TokenField';
import { TokenField } from './TokenField';

const value = new TokenFieldValue([
  { type: 'text', text: 'Send the report to ' },
  { type: 'token', text: 'Ada Lovelace' },
  { type: 'text', text: ' by Friday.' },
]);

const renderToken = (segment: { text?: string }) => <TokenField.Token>{String(segment.text ?? '')}</TokenField.Token>;

// TokenField.Input renders only inside a TokenField; its function child renders each token.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TokenField/TokenInput',
  component: TokenFieldInput,
  args: { children: renderToken, onHoverStart: fn(), onHoverEnd: fn() },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <TokenField defaultValue={value} className="max-w-96">
      <TokenField.Label>Message</TokenField.Label>
      <TokenField.Input {...args}>{renderToken}</TokenField.Input>
      <TokenField.Description>Text mixed with tokens.</TokenField.Description>
    </TokenField>
  ),
});

export const Default = meta.story({});
