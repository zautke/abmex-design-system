// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DEFAULT_QUOTA_BYTES, ToolsPanel, type ToolsPanelValues } from './index';

afterEach(cleanup);

const VALUES: ToolsPanelValues = { tavilyApiKey: '', braveApiKey: '', webSearchProvider: 'auto', vfsQuotaBytes: DEFAULT_QUOTA_BYTES, shellEnabled: false };

describe('ToolsPanel (on ui-v2 Switch, TextField, ToggleButtonGroup)', () => {
  it('values mode: patches for provider, quota and shell; keys are masked until revealed', () => {
    const onChange = vi.fn();
    const { container } = render(<ToolsPanel values={{ ...VALUES, tavilyApiKey: 'key-1' }} onChange={onChange} />);
    expect(container.firstElementChild!.classList).toContain('abmex-ToolsPanel');

    const key = screen.getByLabelText('Tavily API key') as HTMLInputElement;
    expect(key.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show Tavily API key' }));
    expect(key.type).toBe('text');
    expect(screen.getByRole('button', { name: 'Hide Tavily API key' })).toBeTruthy();

    fireEvent.click(screen.getByRole('radio', { name: 'Brave' }));
    expect(onChange).toHaveBeenLastCalledWith({ webSearchProvider: 'brave' });
    fireEvent.click(screen.getByRole('radio', { name: '1 GB' }));
    expect(onChange).toHaveBeenLastCalledWith({ vfsQuotaBytes: 1024 * 1_048_576 });
    fireEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenLastCalledWith({ shellEnabled: true });
    expect(screen.getByText('Disabled')).toBeTruthy();
  });

  it('values mode: a consumer-controlled reveal wins over the local one', () => {
    const onToggleReveal = vi.fn();
    render(<ToolsPanel values={VALUES} onChange={vi.fn()} revealed={{ brave: true }} onToggleReveal={onToggleReveal} />);
    expect((screen.getByLabelText('Brave Search API key') as HTMLInputElement).type).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: 'Hide Brave Search API key' }));
    expect(onToggleReveal).toHaveBeenCalledWith('brave');
  });

  it('sections mode: renders fields from data and returns the caller own ids', () => {
    const onSeg = vi.fn();
    function Consumer() {
      const [on, setOn] = useState(false);
      return (
        <ToolsPanel
          sections={[{ title: 'Search', fields: [
            { kind: 'segmented', label: 'Budget', options: [{ id: 1000, label: '1k' }, { id: 3000, label: '3k' }], value: 1000, onChange: onSeg },
            { kind: 'toggle', ariaLabel: 'Shell access', checked: on, onChange: setOn },
          ] }]}
        />
      );
    }
    render(<Consumer />);
    fireEvent.click(screen.getByRole('radio', { name: '3k' }));
    expect(onSeg).toHaveBeenCalledWith(3000);
    fireEvent.click(screen.getByRole('switch', { name: 'Shell access' }));
    expect(screen.getByText('Enabled')).toBeTruthy();
  });

  it('sections mode: an explicit ariaLabel names a segmented field over its visible label', () => {
    render(
      <ToolsPanel
        sections={[{ title: 'Search', fields: [
          { kind: 'segmented', label: 'Cap', ariaLabel: 'Monthly spending cap', options: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], value: 'a', onChange: () => {} },
        ] }]}
      />,
    );
    expect(screen.getByRole('radiogroup', { name: 'Monthly spending cap' })).toBeTruthy();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    render(<ToolsPanel sections={[]} className="mine" id="t" ref={(el) => { node = el; }} />);
    expect(node!.id).toBe('t');
    expect(node!.classList).toContain('mine');
    expect(node!.classList).toContain('abmex-ToolsPanel');
  });
});
