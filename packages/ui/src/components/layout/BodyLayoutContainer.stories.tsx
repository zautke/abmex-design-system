import preview from '@abmex/storybook/preview';
import { BodyLayoutContainer } from './LayoutContainer';

// Fixed-region alias of LayoutContainer: region="body".
const meta = preview.meta({
  title: 'ABMEX/Components/BodyLayoutContainer',
  component: BodyLayoutContainer,
  args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  render: args => (
    <BodyLayoutContainer {...args} style={{ padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' }}>
      <div>data-layout-region="body"</div>
    </BodyLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
