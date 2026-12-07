import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { StatusDot } from '../../primitives/StatusDot';
import { ScrollableTabStrip, type ScrollableTabItem, type ScrollableTabStripProps } from './ScrollableTabStrip';

const FEW: ScrollableTabItem[] = [
  { id: 'general', label: 'General' },
  { id: 'providers', label: 'Providers' },
  { id: 'tools', label: 'Tools' },
];

const MANY: ScrollableTabItem[] = [
  { id: 'general', label: 'General' },
  { id: 'provider-a', label: 'Provider A' },
  { id: 'provider-b', label: 'Provider B' },
  { id: 'provider-c', label: 'Provider C' },
  { id: 'tools', label: 'Tools' },
  { id: 'servers', label: 'Servers' },
  { id: 'secrets', label: 'Secrets' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'advanced', label: 'Advanced' },
];

// Active tab is controlled; the story holds it so clicks and arrow keys move it.
function Controlled({ width = '20rem', ...args }: ScrollableTabStripProps & { width?: string }) {
  const [active, setActive] = useState(args.activeTab);
  useEffect(() => setActive(args.activeTab), [args.activeTab]);
  return (
    <div style={{ width, color: 'var(--fg)' }}>
      <ScrollableTabStrip
        {...args}
        activeTab={active}
        onTabChange={id => {
          setActive(id);
          args.onTabChange(id);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/ScrollableTabStrip',
  component: ScrollableTabStrip,
  args: {
    tabs: MANY,
    activeTab: 'general',
    ariaLabel: 'Settings sections',
    onTabChange: fn(),
  },
  argTypes: {
    activeTab: { control: 'select', options: MANY.map(t => t.id) },
  },
  render: args => <Controlled {...args} />,
});

/** Nine tabs in a 20 rem strip: it overflows, so the chevrons appear. */
export const Default = meta.story({});

export const FewTabs = meta.story({
  args: { tabs: FEW, activeTab: 'providers' },
  argTypes: { activeTab: { control: 'select', options: FEW.map(t => t.id) } },
});

export const ActiveAtEnd = meta.story({ args: { activeTab: 'advanced' } });

export const WithAdornments = meta.story({
  args: {
    tabs: MANY.map((tab, i) => ({
      ...tab,
      adornment:
        i > 0 && i < 4 ? (
          <span style={{ position: 'absolute', top: 'calc(var(--spacing) * 1)', right: 'calc(var(--spacing) * 1)' }}>
            <StatusDot tone={i === 2 ? 'danger' : 'success'} />
          </span>
        ) : undefined,
    })),
  },
});

export const Wide = meta.story({
  args: { tabs: FEW },
  render: args => <Controlled {...args} width="40rem" />,
});
