import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SecretKeyInput, type SecretKeyInputProps } from './SecretKeyInput';

// Value and reveal are controlled; the story holds them so typing and the eye
// toggle work, and still reports every call to the Actions panel.
function Controlled(args: SecretKeyInputProps) {
  const [value, setValue] = useState(args.value);
  const [revealed, setRevealed] = useState(args.revealed);
  useEffect(() => setValue(args.value), [args.value]);
  useEffect(() => setRevealed(args.revealed), [args.revealed]);
  return (
    <div style={{ width: '22rem', color: 'var(--fg)' }}>
      <SecretKeyInput
        {...args}
        value={value}
        onChange={next => {
          setValue(next);
          args.onChange(next);
        }}
        revealed={revealed}
        onToggleReveal={() => {
          setRevealed(r => !r);
          args.onToggleReveal();
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/SecretKeyInput',
  component: SecretKeyInput,
  args: {
    label: 'API key',
    placeholder: 'key-…',
    value: 'key-0123456789abcdef',
    revealed: false,
    isDisabled: false,
    onChange: fn(),
    onToggleReveal: fn(),
    onBlur: fn(),
  },
  argTypes: {
    revealed: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
  },
  render: args => <Controlled {...args} />,
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { value: '' } });

export const Revealed = meta.story({ args: { revealed: true } });

export const WithHelpLink = meta.story({
  args: { helpLink: { label: 'Get a key', url: 'https://example.com/keys' } },
});

export const Disabled = meta.story({ args: { isDisabled: true } });
