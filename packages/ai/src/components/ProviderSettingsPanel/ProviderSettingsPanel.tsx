// ProviderSettingsPanel: the settings page of one AI provider (enable, server URL, API key, connectivity
// test). It renders `state`, keeps the two text drafts it needs for commit-on-blur, and emits intent
// (`onConfigChange`, `onTest`). The consumer probes, owns the test-flash timer, and knows the providers.
import { useCallback, useEffect, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Button } from '@abmex/ui-v2/Button';
import { ExternalLinkGlyph } from '@abmex/ui-v2/Glyph';
import { Link } from '@abmex/ui-v2/Link';
import { SecretField } from '@abmex/ui-v2/SecretField';
import { StatusDot } from '@abmex/ui-v2/StatusDot';
import { Switch } from '@abmex/ui-v2/Switch';
import { TextField } from '@abmex/ui-v2/TextField';
import { cn } from '../cn';

export interface ProviderModel {
  /** Composite key: "provider-a::model-small". */
  id: string;
  providerId: string;
  providerName: string;
  modelId: string;
  displayName: string;
  size?: number;
  isCloud?: boolean;
  remoteHost?: string;
  remoteModel?: string;
  preferredBaseUrl?: string;
  disabled?: boolean;
  disabledReason?: string;
  contextWindowTokens?: number;
}

export type ProviderStatus = 'unconfigured' | 'probing' | 'connected' | 'disconnected';

export interface ProviderConfig {
  enabled: boolean;
  /** Undefined clears the stored value. */
  apiKey?: string | undefined;
  baseUrl?: string | undefined;
}

/** Per-provider state as the panel reads it: descriptive metadata plus the last probe outcome. */
export interface ProviderState {
  id: string;
  name: string;
  requiresApiKey: boolean;
  supportsBaseUrl: boolean;
  defaultBaseUrl?: string;
  supportsTools: boolean;
  status: ProviderStatus;
  config: ProviderConfig;
  models: ProviderModel[];
  error?: string;
  warning?: string;
}

export type ProviderTestState = 'idle' | 'testing' | 'success' | 'warning' | 'error';

export interface ProviderSettingsPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  state: ProviderState;
  /** Emitted on blur for text fields, immediately for the enable switch. */
  onConfigChange: (patch: Partial<ProviderConfig>) => void;
  /**
   * WIRING: run the connectivity probe. The consumer probes and reflects the outcome back through
   * `testState` / `testMessage`, including resetting them to 'idle' when its flash expires.
   */
  onTest: () => void;
  testState: ProviderTestState;
  /** Error or warning text for a failed or degraded test. Shown only in those states. */
  testMessage?: string | null;
  /** WIRING: whether to show the API-key field. Defaults to `state.requiresApiKey`. */
  showApiKey?: boolean;
  /** WIRING: label override, e.g. "API key (optional for local hosts)". @default 'API Key' */
  apiKeyLabel?: string;
  /** WIRING: e.g. "sk-…", or "From .env.local" when a seed exists. */
  apiKeyPlaceholder?: string;
  /** WIRING: per-provider console URL. The panel has no link table. */
  apiKeyHelpLink?: { label: string; url: string };
  /** WIRING: provider-specific callouts, rendered under the URL field. Keeps the panel ignorant of any one provider. */
  children?: ReactNode;
  /**
   * Classes added after the identity class `abmex-ProviderSettingsPanel` and the default classes.
   * @default 'abmex-ProviderSettingsPanel'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

function tone(status: ProviderStatus, warning?: string) {
  if (status === 'connected') return warning ? 'warning' : 'success';
  if (status === 'probing') return 'warning';
  if (status === 'disconnected') return 'danger';
  return 'neutral';
}

function statusText(state: ProviderState): string {
  const n = state.models.length;
  if (state.status === 'connected') {
    return state.warning ? `Connected with warning — ${state.warning}` : `Connected — ${n} model${n !== 1 ? 's' : ''}`;
  }
  if (state.status === 'probing') return 'Connecting…';
  if (state.status === 'unconfigured') return `Not configured${state.error ? `: ${state.error}` : ''}`;
  return `Disconnected${state.error ? `: ${state.error}` : ''}`;
}

const svg = { width: '0.6875rem', height: '0.6875rem', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

function TestIcon({ testState }: { testState: ProviderTestState }) {
  if (testState === 'testing') return <svg {...svg} className="motion-safe:animate-spin"><path d="M21 12a9 9 0 1 1-6.2-8.6" /></svg>;
  if (testState === 'success') return <svg {...svg} className="text-success"><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>;
  if (testState === 'warning') return <svg {...svg} className="text-warning-soft-fg"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" /></svg>;
  if (testState === 'error') return <svg {...svg} className="text-danger"><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" /></svg>;
  return null;
}

export function ProviderSettingsPanel({
  state,
  onConfigChange,
  onTest,
  testState,
  testMessage,
  showApiKey,
  apiKeyLabel = 'API Key',
  apiKeyPlaceholder,
  apiKeyHelpLink,
  children,
  className,
  ...props
}: ProviderSettingsPanelProps) {
  const defaultBaseUrl = state.defaultBaseUrl ?? '';
  const [apiKeyDraft, setApiKeyDraft] = useState(state.config.apiKey ?? '');
  const [baseUrlDraft, setBaseUrlDraft] = useState(state.config.baseUrl ?? defaultBaseUrl);

  // The config can change under us (another surface saved, a probe rewrote the URL): drafts follow it.
  useEffect(() => setApiKeyDraft(state.config.apiKey ?? ''), [state.config.apiKey]);
  useEffect(() => setBaseUrlDraft(state.config.baseUrl ?? defaultBaseUrl), [state.config.baseUrl, defaultBaseUrl]);

  const enabled = state.config.enabled;

  const commitApiKey = useCallback(() => {
    const trimmed = apiKeyDraft.trim();
    if (trimmed !== (state.config.apiKey ?? '')) onConfigChange({ apiKey: trimmed || undefined });
  }, [apiKeyDraft, state.config.apiKey, onConfigChange]);

  const commitBaseUrl = useCallback(() => {
    const trimmed = baseUrlDraft.trim();
    if (trimmed !== (state.config.baseUrl ?? '')) onConfigChange({ baseUrl: trimmed || undefined });
  }, [baseUrlDraft, state.config.baseUrl, onConfigChange]);

  const showKeyField = showApiKey ?? state.requiresApiKey;

  return (
    <div data-slot="provider-settings-panel" {...props} className={cn('abmex-ProviderSettingsPanel space-y-4', className)}>
      <Switch isSelected={enabled} onChange={(isSelected) => onConfigChange({ enabled: isSelected })}>
        <span className="font-medium">Enable {state.name}</span>
      </Switch>

      {state.supportsBaseUrl ? (
        <TextField className="w-full" value={baseUrlDraft} onChange={setBaseUrlDraft} isDisabled={!enabled} aria-label={`${state.name} server URL`}>
          <TextField.Label className="text-xs">Server URL</TextField.Label>
          <TextField.Input
            className="text-xs"
            spellCheck={false}
            {...(defaultBaseUrl ? { placeholder: defaultBaseUrl } : {})}
            onBlur={commitBaseUrl}
          />
        </TextField>
      ) : null}

      {children}

      {showKeyField ? (
        <div className="flex flex-col gap-1">
          <SecretField
            label={apiKeyLabel}
            {...(apiKeyPlaceholder ? { placeholder: apiKeyPlaceholder } : {})}
            value={apiKeyDraft}
            onChange={setApiKeyDraft}
            onBlur={commitApiKey}
            isDisabled={!enabled}
          />
          {apiKeyHelpLink ? (
            <Link href={apiKeyHelpLink.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 self-end text-xs text-fg-muted hover:text-fg">
              {apiKeyHelpLink.label}
              <ExternalLinkGlyph className="size-2.5" />
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center justify-between border-t border-border pt-1">
        <div className="flex min-w-0 items-center gap-2">
          <StatusDot tone={tone(state.status, state.warning)} pulse={state.status === 'probing'} />
          <span className="truncate text-xs text-fg-muted">{statusText(state)}</span>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="ml-2 shrink-0 gap-1.5"
          aria-label={`Test ${state.name}`}
          isDisabled={!enabled || testState === 'testing'}
          onPress={onTest}
        >
          <TestIcon testState={testState} />
          Test
        </Button>
      </div>

      {(testState === 'error' || testState === 'warning') && testMessage ? (
        <p className={cn('truncate text-xs', testState === 'warning' ? 'text-warning-soft-fg' : 'text-danger')}>{testMessage}</p>
      ) : null}
    </div>
  );
}
