import preview from '@abmex/storybook/preview';
import { TokenFieldValue } from 'react-aria-components/TokenField';
import { TokenFieldToken } from '../../contract/__tests__/parts/TokenField';
import { TokenField } from './TokenField';

const value = new TokenFieldValue([
  { type: 'text', text: 'Send the report to ' },
  { type: 'token', text: 'Ada Lovelace' },
  { type: 'text', text: ' by Friday.' },
]);

// TokenField.Token renders only from the function child of TokenField.Input; the field holds one token (Ada Lovelace).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TokenField/Token',
  component: TokenFieldToken,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <TokenField defaultValue={value} className="max-w-96">
      <TokenField.Label>Message</TokenField.Label>
      <TokenField.Input>{(segment) => <TokenField.Token {...args}>{String((segment as { text?: string }).text ?? '')}</TokenField.Token>}</TokenField.Input>
      <TokenField.Description>Text mixed with tokens.</TokenField.Description>
    </TokenField>
  ),
});

export const Default = meta.story({});
