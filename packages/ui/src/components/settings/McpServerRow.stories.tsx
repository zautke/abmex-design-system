import preview from '@abmex/storybook/preview';
import { McpServerRow } from './McpServerList';
import { SettingsList } from './SettingsLayout';

// A row is an <li>; it renders inside the list it belongs to.
const meta = preview.meta({
  title: 'ABMEX/AI/Settings/McpServerRow',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
  component: McpServerRow,
  args: { server: { id: 'server-a', name: 'server-a', status: 'ready', toolCount: 3 } },
  render: args => (
    <div style={{ width: '24rem', color: 'var(--fg)' }}>
      <SettingsList>
        <McpServerRow {...args} />
      </SettingsList>
    </div>
  ),
});

export const Default = meta.story({});

export const OneTool = meta.story({
  args: { server: { id: 'server-a', name: 'server-a', status: 'ready', toolCount: 1 } },
});

export const Idle = meta.story({ args: { server: { id: 'server-a', name: 'server-a', status: 'idle' } } });

export const Connecting = meta.story({
  args: { server: { id: 'server-a', name: 'server-a', status: 'connecting' } },
});

export const Reloading = meta.story({
  args: { server: { id: 'server-a', name: 'server-a', status: 'reloading', toolCount: 3 } },
});

export const ErrorState = meta.story({
  args: {
    server: {
      id: 'server-a',
      name: 'server-a',
      status: 'error',
      toolCount: 0,
      error: 'Connection refused. Check that the server process is running.',
    },
  },
});

export const LongName = meta.story({
  args: {
    server: {
      id: 'long',
      name: 'server-with-a-very-long-name-that-needs-truncating',
      status: 'ready',
      toolCount: 42,
    },
  },
});
