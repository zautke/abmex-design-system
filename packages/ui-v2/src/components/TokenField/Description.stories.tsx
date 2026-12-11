import preview from '@abmex/storybook/preview';
import { TokenFieldValue } from 'react-aria-components/TokenField';
import { TokenFieldDescription } from '../../contract/__tests__/parts/TokenField';
import { TokenField } from './TokenField';

const value = new TokenFieldValue([
  { type: 'text', text: 'Send the report to ' },
  { type: 'token', text: 'Ada Lovelace' },
  { type: 'text', text: ' by Friday.' },
]);

// TokenField.Description renders only inside a TokenField, which describes the field by it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/TokenField/Description',
  component: TokenFieldDescription,
  args: { children: 'Text mixed with tokens.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <TokenField defaultValue={value} className="max-w-96">
      <TokenField.Label>Message</TokenField.Label>
      <TokenField.Input>{(segment) => <TokenField.Token>{String((segment as { text?: string }).text ?? '')}</TokenField.Token>}</TokenField.Input>
      <TokenField.Description {...args} />
    </TokenField>
  ),
});

export const Default = meta.story({});
