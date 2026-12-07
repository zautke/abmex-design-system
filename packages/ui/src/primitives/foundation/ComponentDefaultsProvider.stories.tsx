import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from './Button';
import { ComponentDefaultsProvider } from './contract';
import { Text } from './Text';

const meta = preview.meta({
  title: 'ABMEX/Components/ComponentDefaultsProvider',
  component: ComponentDefaultsProvider,
  args: { defaults: { Button: { options: { variant: 'outline', size: 'sm' } }, Text: { options: { tone: 'muted' } } } },
  render: args => (
    <ComponentDefaultsProvider {...args}>
      <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)', alignItems: 'center' }}>
        <Text>Defaults from the provider</Text>
        <Button onAction={fn()}>Cancel</Button>
        <Button onAction={fn()} options={{ variant: 'solid' }}>Instance prop wins</Button>
      </div>
    </ComponentDefaultsProvider>
  ),
});

export const Default = meta.story({});

export const Nested = meta.story({
  render: () => (
    <ComponentDefaultsProvider defaults={{ Button: { options: { variant: 'ghost' } } }}>
      <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)' }}>
        <Button onAction={fn()}>Outer default: ghost</Button>
        <ComponentDefaultsProvider defaults={{ Button: { options: { size: 'lg' } } }}>
          <Button onAction={fn()}>Inner merges: ghost and large</Button>
        </ComponentDefaultsProvider>
      </div>
    </ComponentDefaultsProvider>
  ),
});

export const NoProvider = meta.story({
  render: () => <Button onAction={fn()}>Built-in defaults</Button>,
});
