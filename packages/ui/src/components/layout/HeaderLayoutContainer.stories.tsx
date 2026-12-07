import preview from '@abmex/storybook/preview';
import { HeaderLayoutContainer } from './LayoutContainer';

// Fixed-region alias of LayoutContainer: region="header".
const meta = preview.meta({
  title: 'ABMEX/Components/HeaderLayoutContainer',
  component: HeaderLayoutContainer,
  args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  render: args => (
    <HeaderLayoutContainer {...args} style={{ padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' }}>
      <div>data-layout-region="header"</div>
    </HeaderLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
