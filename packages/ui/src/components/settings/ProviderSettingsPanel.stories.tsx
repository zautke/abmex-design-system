import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import type { ProviderModel, ProviderState } from '../../types/provider';
import { CopyCommandCallout } from './CopyCommandCallout';
import { ProviderSettingsPanel, type ProviderSettingsPanelProps } from './ProviderSettingsPanel';

const model = (modelId: string, displayName: string): ProviderModel => ({
  id: `provider-a::${modelId}`,
  providerId: 'provider-a',
  providerName: 'Provider A',
  modelId,
  displayName,
});

const CONNECTED: ProviderState = {
  id: 'provider-a',
  name: 'Provider A',
  requiresApiKey: true,
  supportsBaseUrl: false,
  supportsTools: true,
  status: 'connected',
  config: { enabled: true, apiKey: 'key-0123456789abcdef' },
  models: [model('model-small', 'Model small'), model('model-medium', 'Model medium'), model('model-large', 'Model large')],
};

const LOCAL_HOST: ProviderState = {
  id: 'provider-b',
  name: 'Provider B',
  requiresApiKey: false,
  supportsBaseUrl: true,
  defaultBaseUrl: 'http://localhost:11500',
  supportsTools: true,
  status: 'connected',
  config: { enabled: true },
  models: [model('model-local', 'Model local')],
};

// The story plays the consumer: config patches are merged into the provider
// state it holds, so the switch and fields stay live.
function Consumer(args: ProviderSettingsPanelProps) {
  const [state, setState] = useState(args.state);
  useEffect(() => setState(args.state), [args.state]);
  return (
    <div style={{ width: '24rem', color: 'var(--fg)' }}>
      <ProviderSettingsPanel
        {...args}
        state={state}
        onConfigChange={patch => {
          setState(s => ({ ...s, config: { ...s.config, ...patch } }));
          args.onConfigChange(patch);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Settings/ProviderSettingsPanel',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Settings/ProviderSettingsPanel in @abmex/ai' } },
  component: ProviderSettingsPanel,
  args: {
    state: CONNECTED,
    testState: 'idle',
    testMessage: null,
    apiKeyLabel: 'API key',
    apiKeyPlaceholder: 'key-…',
    apiKeyHelpLink: { label: 'Get a key', url: 'https://example.com/keys' },
    onConfigChange: fn(),
    onTest: fn(),
  },
  argTypes: {
    testState: { control: 'inline-radio', options: ['idle', 'testing', 'success', 'warning', 'error'] },
    showApiKey: { control: 'boolean' },
  },
  render: args => <Consumer {...args} />,
});

export const Default = meta.story({});

export const Unconfigured = meta.story({
  args: {
    state: { ...CONNECTED, status: 'unconfigured', config: { enabled: true }, models: [], error: 'API key missing' },
  },
});

export const Disabled = meta.story({ args: { state: { ...CONNECTED, config: { ...CONNECTED.config, enabled: false } } } });

export const Probing = meta.story({ args: { state: { ...CONNECTED, status: 'probing' }, testState: 'testing' } });

export const TestSucceeded = meta.story({ args: { testState: 'success' } });

export const TestWarning = meta.story({
  args: {
    state: { ...CONNECTED, warning: 'Model list is partial' },
    testState: 'warning',
    testMessage: 'Connected, but 2 models could not be listed.',
  },
});

export const TestFailed = meta.story({
  args: {
    state: { ...CONNECTED, status: 'disconnected', models: [], error: 'HTTP 401' },
    testState: 'error',
    testMessage: 'The key was rejected. Check it and test again.',
  },
});

export const LocalHost = meta.story({
  args: {
    state: LOCAL_HOST,
    showApiKey: true,
    apiKeyLabel: 'API key (optional for local hosts)',
    apiKeyHelpLink: undefined,
  },
});

export const WithCallout = meta.story({
  args: {
    state: { ...LOCAL_HOST, status: 'disconnected', models: [], error: 'HTTP 403' },
    testState: 'error',
    testMessage: 'The server refused this origin.',
  },
  render: args => (
    <Consumer {...args}>
      <CopyCommandCallout
        title="The server refused this origin"
        description="Allow this origin on the server, restart it, then test again."
        commands={[{ label: 'Copy command', command: 'export EXAMPLE_ALLOWED_ORIGINS="*"' }]}
        onCopy={async () => {}}
      />
    </Consumer>
  ),
});
