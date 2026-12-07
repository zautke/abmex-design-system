import preview from '@abmex/storybook/preview';
import { InputLayoutContainer } from './LayoutContainer';

// Fixed-region alias of LayoutContainer: region="input-region".
const meta = preview.meta({
  title: 'ABMEX/Components/InputLayoutContainer',
  component: InputLayoutContainer,
  args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  render: args => (
    <InputLayoutContainer {...args} style={{ padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' }}>
      <div>data-layout-region="input-region"</div>
    </InputLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
