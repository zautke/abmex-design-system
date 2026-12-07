import preview from '@abmex/storybook/preview';
import { BaseLayoutContainer } from './BaseLayoutContainer';

const cell = { padding: 'calc(var(--spacing) * 3)', background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--fg)' };

const meta = preview.meta({
  title: 'ABMEX/Components/BaseLayoutContainer',
  component: BaseLayoutContainer,
  args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 3)' } },
  render: args => (
    <BaseLayoutContainer {...args}>
      <div style={cell}>One</div>
      <div style={cell}>Two</div>
      <div style={cell}>Three</div>
    </BaseLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Column = meta.story({ args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } } });

export const Grid = meta.story({
  render: () => (
    <BaseLayoutContainer as="section" options={{ display: 'grid', gap: 'calc(var(--spacing) * 2)' }} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
      <div style={cell}>One</div>
      <div style={cell}>Two</div>
      <div style={cell}>Three</div>
    </BaseLayoutContainer>
  ),
});

export const Block = meta.story({ args: { options: { display: 'block' } } });
