import preview from '@abmex/storybook/preview';
import { OverlayLayoutContainer } from './LayoutContainer';

// Fixed-region alias of LayoutContainer: region="overlay".
const meta = preview.meta({
  title: 'ABMEX/Components/OverlayLayoutContainer',
  component: OverlayLayoutContainer,
  args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  render: args => (
    <OverlayLayoutContainer {...args} style={{ padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' }}>
      <div>data-layout-region="overlay"</div>
    </OverlayLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
