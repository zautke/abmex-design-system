import preview from '@abmex/storybook/preview';
import { TokenField } from './TokenField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/TokenField',
  component: TokenField,
  args: { isDisabled: false, isReadOnly: false, unstyled: false },
  argTypes: { value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <TokenField {...args} className="max-w-96">
      <TokenField.Label>Message</TokenField.Label>
      <TokenField.Input>{(segment) => <TokenField.Token>{String((segment as { text?: string }).text ?? '')}</TokenField.Token>}</TokenField.Input>
      <TokenField.Description>Text mixed with tokens.</TokenField.Description>
    </TokenField>
  ),
});

export const Default = meta.story({});
