import preview from '@abmex/storybook/preview';
import { TokenFieldValue } from 'react-aria-components/TokenField';
import { TokenFieldLabel } from '../../contract/__tests__/parts/TokenField';
import { TokenField } from './TokenField';

const value = new TokenFieldValue([
  { type: 'text', text: 'Send the report to ' },
  { type: 'token', text: 'Ada Lovelace' },
  { type: 'text', text: ' by Friday.' },
]);

// TokenField.Label renders only inside a TokenField; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TokenField/Label',
  component: TokenFieldLabel,
  args: { children: 'Message' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TokenField defaultValue={value} className="max-w-96">
      <TokenField.Label {...args} />
      <TokenField.Input>{(segment) => <TokenField.Token>{String((segment as { text?: string }).text ?? '')}</TokenField.Token>}</TokenField.Input>
      <TokenField.Description>Text mixed with tokens.</TokenField.Description>
    </TokenField>
  ),
});

export const Default = meta.story({});
