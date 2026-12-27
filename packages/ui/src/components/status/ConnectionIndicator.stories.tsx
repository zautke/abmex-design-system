import preview from '@abmex/storybook/preview';
import { ConnectionIndicator } from './ConnectionIndicator';

const meta = preview.meta({
  title: 'ABMEX/UI/Status/ConnectionIndicator',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Status/ConnectionIndicator in @abmex/ai' } },
  component: ConnectionIndicator,
  args: { connectedCount: 1, isLoading: false, label: 'Provider A · 3 models' },
  argTypes: {
    connectedCount: { control: { type: 'number', min: 0 } },
    isLoading: { control: 'boolean' },
    label: { control: 'text' },
  },
  render: args => (
    <div style={{ color: 'var(--fg)' }}>
      <ConnectionIndicator {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const Connecting = meta.story({ args: { isLoading: true } });

export const Disconnected = meta.story({ args: { connectedCount: 0 } });

export const SeveralProviders = meta.story({ args: { connectedCount: 3, label: '3 providers · 12 models' } });
