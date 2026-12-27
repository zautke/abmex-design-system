import preview from '@abmex/storybook/preview';
import { ConnectionIndicator } from './ConnectionIndicator';

const meta = preview.meta({
  title: 'ABMEX/AI/Status/ConnectionIndicator',
  component: ConnectionIndicator,
  args: { connectedCount: 1, isLoading: false, label: 'Provider A · 3 models' },
  argTypes: {
    connectedCount: { control: { type: 'number', min: 0 } },
    className: { control: false },
    ref: { control: false },
  },
});

export const Default = meta.story({});
export const Connecting = meta.story({ args: { isLoading: true } });
export const Disconnected = meta.story({ args: { connectedCount: 0 } });
/** Second composition: several providers reduced to one label by the consumer. */
export const SeveralProviders = meta.story({ args: { connectedCount: 3, label: '3 providers · 12 models' } });
