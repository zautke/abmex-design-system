import preview from '@abmex/storybook/preview';
import { LayoutContainer } from './LayoutContainer';

const box = { padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' };

const meta = preview.meta({
  title: 'ABMEX/Components/LayoutContainer',
  component: LayoutContainer,
  args: { region: 'body', options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  argTypes: { region: { control: 'select', options: ['app-root', 'header', 'body', 'chat-column', 'chat-main', 'input-region', 'overlay'] } },
  render: args => (
    <LayoutContainer {...args} style={box}>
      <div>The region is written to data-layout-region.</div>
      <div>Containment defaults to inline-size layout paint.</div>
    </LayoutContainer>
  ),
});

export const Default = meta.story({});

export const AppShell = meta.story({
  render: () => (
    <LayoutContainer region="app-root" options={{ display: 'grid' }} style={{ ...box, gridTemplateRows: 'auto 1fr auto', height: '20rem', gap: 'calc(var(--spacing) * 2)' }}>
      <LayoutContainer region="header" style={box}>Header</LayoutContainer>
      <LayoutContainer region="chat-main" style={box}>Main</LayoutContainer>
      <LayoutContainer region="input-region" style={box}>Input</LayoutContainer>
    </LayoutContainer>
  ),
});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
