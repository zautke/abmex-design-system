import preview from '@abmex/storybook/preview';
import { AppRootLayoutContainer } from './LayoutContainer';

// Fixed-region alias of LayoutContainer: region="app-root".
const meta = preview.meta({
  title: 'ABMEX/Components/AppRootLayoutContainer',
  component: AppRootLayoutContainer,
  args: { options: { display: 'flex', direction: 'column', gap: 'calc(var(--spacing) * 2)' } },
  render: args => (
    <AppRootLayoutContainer {...args} style={{ padding: 'calc(var(--spacing) * 3)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)' }}>
      <div>data-layout-region="app-root"</div>
    </AppRootLayoutContainer>
  ),
});

export const Default = meta.story({});

export const Row = meta.story({ args: { options: { display: 'flex', direction: 'row', gap: 'calc(var(--spacing) * 4)' } } });
