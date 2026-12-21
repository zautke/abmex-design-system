import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from './Button';
import { ComponentDefaultsProvider, useComponentDefaults, useComponentProps, useRoot } from './contract';
import type { RenderProps } from './contract';
import { Text } from './Text';
import type { TextProps } from './Text';

const meta = preview.meta({
  title: 'ABMEX/UI/ComponentDefaultsProvider',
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

/** How a component joins the contract: provider defaults merge under its own props, and `useRoot` renders the element. */
function Note(props: TextProps) {
  const defaults = useComponentDefaults('Text');
  const { unstyled = false, options, children, ...rest } = useComponentProps('Text', props);
  const { render, props: rootProps } = useRoot(rest as RenderProps, { unstyled }, 'p', { style: { margin: 0, color: 'var(--fg)' } });
  return render({ ...rootProps, children: <>{children} (tone: {options?.tone ?? 'default'}; from the provider: {defaults?.options?.tone ?? 'none'})</> });
}

export const CustomComponent = meta.story({
  render: () => (
    <ComponentDefaultsProvider defaults={{ Text: { options: { tone: 'muted' } } }}>
      <Note>Inherits</Note>
      <Note options={{ tone: 'strong' }}>Overrides</Note>
    </ComponentDefaultsProvider>
  ),
});
