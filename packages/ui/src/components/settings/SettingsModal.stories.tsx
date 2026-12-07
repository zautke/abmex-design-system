import { useEffect, useState } from 'react';
import { Button } from '@heroui/react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { McpServerList } from './McpServerList';
import type { ScrollableTabItem } from './ScrollableTabStrip';
import { SecretsList } from './SecretsList';
import { SettingsSection } from './SettingsLayout';
import { SettingsModal, type SettingsModalProps } from './SettingsModal';

const TABS: ScrollableTabItem[] = [
  { id: 'general', label: 'General' },
  { id: 'servers', label: 'Servers' },
  { id: 'secrets', label: 'Secrets' },
];

const MANY_TABS: ScrollableTabItem[] = [
  ...TABS,
  { id: 'provider-a', label: 'Provider A' },
  { id: 'provider-b', label: 'Provider B' },
  { id: 'tools', label: 'Tools' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'advanced', label: 'Advanced' },
];

function Panel({ tab }: { tab: string }) {
  if (tab === 'servers') {
    return (
      <McpServerList
        servers={[
          { id: 'server-a', name: 'server-a', status: 'ready', toolCount: 3 },
          { id: 'server-b', name: 'server-b', status: 'connecting' },
        ]}
      />
    );
  }
  if (tab === 'secrets') {
    return <SecretsList names={['EXAMPLE_API_KEY']} onAdd={() => {}} onRemove={() => {}} />;
  }
  return (
    <SettingsSection title={tab} description="The consumer maps the active tab to a panel and passes it as children.">
      <p style={{ margin: 0, fontSize: '0.875rem' }}>Content for the {tab} tab.</p>
    </SettingsSection>
  );
}

// The shell is fully controlled: the story holds open state and the active tab,
// renders the active panel, and keeps a button to reopen it after closing.
function Consumer(args: SettingsModalProps) {
  const [open, setOpen] = useState(args.isOpen);
  const [tab, setTab] = useState(args.activeTab);
  useEffect(() => setOpen(args.isOpen), [args.isOpen]);
  useEffect(() => setTab(args.activeTab), [args.activeTab]);
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Open settings
      </Button>
      <SettingsModal
        {...args}
        isOpen={open}
        onClose={() => {
          setOpen(false);
          args.onClose();
        }}
        activeTab={tab}
        onTabChange={id => {
          setTab(id);
          args.onTabChange(id);
        }}
      >
        <Panel tab={tab} />
      </SettingsModal>
    </>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/SettingsModal',
  component: SettingsModal,
  args: {
    isOpen: true,
    title: 'Settings',
    tabs: TABS,
    activeTab: 'general',
    onClose: fn(),
    onTabChange: fn(),
    children: null,
  },
  argTypes: {
    isOpen: { control: 'boolean' },
    activeTab: { control: 'select', options: MANY_TABS.map(t => t.id) },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
  render: args => <Consumer {...args} />,
});

export const Default = meta.story({});

export const ServersTab = meta.story({ args: { activeTab: 'servers' } });

/** Eight tabs overflow the strip; the chevrons scroll it. */
export const ManyTabs = meta.story({ args: { tabs: MANY_TABS, activeTab: 'tools' } });

export const CustomTitle = meta.story({ args: { title: 'Workspace settings', tabsAriaLabel: 'Workspace sections' } });

export const Closed = meta.story({ args: { isOpen: false } });
