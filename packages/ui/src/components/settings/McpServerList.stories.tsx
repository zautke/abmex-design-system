import preview from '@abmex/storybook/preview';
import { McpServerList, type McpServerView } from './McpServerList';

const SERVERS: McpServerView[] = [
  { id: 'server-a', name: 'server-a', status: 'ready', toolCount: 3 },
  { id: 'server-b', name: 'server-b', status: 'connecting' },
  { id: 'server-c', name: 'server-c', status: 'error', toolCount: 0, error: 'Connection refused' },
  { id: 'server-d', name: 'server-d', status: 'ready', toolCount: 1 },
];

const MANY: McpServerView[] = Array.from({ length: 12 }, (_, i) => {
  const statuses = ['ready', 'ready', 'reloading', 'idle', 'error'] as const;
  const status = statuses[i % statuses.length]!;
  return {
    id: `server-${i + 1}`,
    name: `server-${i + 1}`,
    status,
    toolCount: status === 'ready' ? i + 2 : undefined,
    error: status === 'error' ? 'Handshake timed out after 10 s' : undefined,
  };
});

const meta = preview.meta({
  title: 'ABMEX/UI/Settings/McpServerList',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Settings/McpServerList in @abmex/ai' } },
  component: McpServerList,
  args: { servers: SERVERS, emptyMessage: 'No servers connected yet.' },
  render: args => (
    <div style={{ width: '24rem', color: 'var(--fg)' }}>
      <McpServerList {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { servers: [] } });

export const CustomEmptyMessage = meta.story({
  args: { servers: [], emptyMessage: 'Add a server to the config to see it here.' },
});

export const AllStatuses = meta.story({
  args: {
    servers: [
      { id: 'idle', name: 'server-idle', status: 'idle' },
      { id: 'connecting', name: 'server-connecting', status: 'connecting' },
      { id: 'ready', name: 'server-ready', status: 'ready', toolCount: 5 },
      { id: 'reloading', name: 'server-reloading', status: 'reloading', toolCount: 5 },
      { id: 'error', name: 'server-error', status: 'error', error: 'Process exited with code 1' },
    ],
  },
});

export const ManyServers = meta.story({ args: { servers: MANY } });
