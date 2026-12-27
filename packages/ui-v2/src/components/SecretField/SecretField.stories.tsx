import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { SecretField } from './SecretField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/SecretField',
  component: SecretField,
  args: { label: 'API key', description: 'Stored on this device only.', placeholder: 'sk-...', defaultRevealed: false, isDisabled: false, isInvalid: false, unstyled: false, onRevealChange: fn() },
  argTypes: { isRevealed: { control: 'boolean' }, className: { control: false }, style: { control: false }, onChange: { control: false } },
});

export const Default = meta.story({});

/** `value` and `isRevealed` owned by the parent. */
export const Controlled = meta.story({
  render: (args) => {
    const [value, setValue] = useState('sk-demo-1234');
    const [revealed, setRevealed] = useState(true);
    return <SecretField {...args} value={value} onChange={setValue} isRevealed={revealed} onRevealChange={setRevealed} />;
  },
});
