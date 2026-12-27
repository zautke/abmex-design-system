// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ProviderSettingsPanel, type ProviderState } from './index';

afterEach(cleanup);

const CLOUD: ProviderState = {
  id: 'provider-a',
  name: 'Provider A',
  requiresApiKey: true,
  supportsBaseUrl: false,
  supportsTools: true,
  status: 'connected',
  config: { enabled: true, apiKey: 'key-1' },
  models: [
    { id: 'a::m1', providerId: 'provider-a', providerName: 'Provider A', modelId: 'm1', displayName: 'M1' },
    { id: 'a::m2', providerId: 'provider-a', providerName: 'Provider A', modelId: 'm2', displayName: 'M2' },
  ],
};
const LOCAL: ProviderState = { ...CLOUD, id: 'provider-b', name: 'Provider B', requiresApiKey: false, supportsBaseUrl: true, defaultBaseUrl: 'http://localhost:11500', config: { enabled: true } };

const base = { onConfigChange: vi.fn(), onTest: vi.fn(), testState: 'idle' } as const;

describe('ProviderSettingsPanel (on ui-v2 Switch, TextField, Button, StatusDot)', () => {
  it('enable switch emits at once; Test runs the probe and is named after the provider', () => {
    const onConfigChange = vi.fn();
    const onTest = vi.fn();
    const { container } = render(<ProviderSettingsPanel {...base} state={CLOUD} onConfigChange={onConfigChange} onTest={onTest} />);
    expect(container.firstElementChild!.classList).toContain('abmex-ProviderSettingsPanel');
    expect(screen.getByText('Connected — 2 models')).toBeTruthy();
    fireEvent.click(screen.getByRole('switch', { name: 'Enable Provider A' }));
    expect(onConfigChange).toHaveBeenCalledWith({ enabled: false });
    fireEvent.click(screen.getByRole('button', { name: 'Test Provider A' }));
    expect(onTest).toHaveBeenCalledOnce();
  });

  it('text fields commit on blur, trimmed', () => {
    const onConfigChange = vi.fn();
    render(<ProviderSettingsPanel {...base} state={LOCAL} showApiKey onConfigChange={onConfigChange} />);
    const url = screen.getByLabelText('Provider B server URL') as HTMLInputElement;
    expect(url.value).toBe('http://localhost:11500');
    // Same as v1: blurring the untouched default commits the URL it shows.
    fireEvent.blur(url);
    expect(onConfigChange).toHaveBeenLastCalledWith({ baseUrl: 'http://localhost:11500' });
    onConfigChange.mockClear();
    fireEvent.change(url, { target: { value: '  http://host:1  ' } });
    fireEvent.blur(url);
    expect(onConfigChange).toHaveBeenLastCalledWith({ baseUrl: 'http://host:1' });
    const key = screen.getByLabelText('API Key');
    fireEvent.change(key, { target: { value: ' k2 ' } });
    fireEvent.blur(key);
    expect(onConfigChange).toHaveBeenLastCalledWith({ apiKey: 'k2' });
    cleanup();
    render(<ProviderSettingsPanel {...base} state={CLOUD} onConfigChange={onConfigChange} />);
    fireEvent.change(screen.getByLabelText('API Key'), { target: { value: '  ' } });
    fireEvent.blur(screen.getByLabelText('API Key'));
    expect(onConfigChange).toHaveBeenLastCalledWith({ apiKey: undefined });
  });

  it('disabled provider locks the fields and Test; a failed test shows its message; slot renders', () => {
    const { rerender } = render(<ProviderSettingsPanel {...base} state={{ ...CLOUD, config: { enabled: false } }} />);
    expect((screen.getByRole('button', { name: 'Test Provider A' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByLabelText('API Key') as HTMLInputElement).disabled).toBe(true);
    rerender(
      <ProviderSettingsPanel {...base} state={{ ...CLOUD, status: 'disconnected', error: 'HTTP 401' }} testState="error" testMessage="Key rejected">
        <div>callout</div>
      </ProviderSettingsPanel>,
    );
    expect(screen.getByText('Disconnected: HTTP 401')).toBeTruthy();
    expect(screen.getByText('Key rejected').className).toContain('text-danger');
    expect(screen.getByText('callout')).toBeTruthy();
  });

  it('a warning is drawn in the readable warning text role, icon and message', () => {
    const { container } = render(<ProviderSettingsPanel {...base} state={CLOUD} testState="warning" testMessage="Partial list" />);
    expect(screen.getByText('Partial list').classList).toContain('text-warning-soft-fg');
    expect(container.querySelectorAll('svg.text-warning-soft-fg')).toHaveLength(1);
    expect(container.querySelector('.text-warning')).toBeNull();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    render(<ProviderSettingsPanel {...base} state={CLOUD} className="mine" id="p" ref={(el) => { node = el; }} />);
    expect(node!.id).toBe('p');
    expect(node!.classList).toContain('mine');
  });
});
