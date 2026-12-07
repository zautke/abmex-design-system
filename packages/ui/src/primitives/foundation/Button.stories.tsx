import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from './Button';

const meta = preview.meta({
  title: 'ABMEX/Components/Button',
  component: Button,
  args: { children: 'Save', options: { size: 'md', variant: 'solid' }, disabled: false, onAction: fn() },
});

export const Default = meta.story({});

export const Variants = meta.story({
  render: args => (
    <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)' }}>
      {(['solid', 'outline', 'ghost'] as const).map(variant => <Button key={variant} onAction={args.onAction} options={{ variant }}>{variant}</Button>)}
    </div>
  ),
});

export const Sizes = meta.story({
  render: args => (
    <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)', alignItems: 'center' }}>
      {(['sm', 'md', 'lg'] as const).map(size => <Button key={size} onAction={args.onAction} options={{ size }}>Size {size}</Button>)}
    </div>
  ),
});

export const Disabled = meta.story({ args: { disabled: true, children: 'Unavailable' } });

export const AsLink = meta.story({ render: args => <Button as="a" href="#" onAction={args.onAction}>Open settings</Button> });

export const StateChildren = meta.story({
  args: { children: state => (state.disabled ? 'Saving…' : `Save (${state.variant})`) },
});
