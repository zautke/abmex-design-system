// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ModelPicker, type ModelPickerModel } from './index';

// jsdom lacks CSS.escape, which RAC's focus management calls; browsers have it.
if (!globalThis.CSS?.escape) Object.assign(globalThis, { CSS: { escape: (value: string) => value.replace(/([^\w-])/g, '\\$1') } });

afterEach(cleanup);

const m = (modelId: string, providerId: string, providerName: string, extra: Partial<ModelPickerModel> = {}): ModelPickerModel => ({
  id: `${providerId}::${modelId}`,
  providerId,
  providerName,
  displayName: modelId,
  ...extra,
});
const models = [
  m('model-b', 'provider-a', 'Provider A'),
  m('model-a', 'provider-a', 'Provider A'),
  m('model-d', 'provider-b', 'Provider B'),
  m('model-e', 'provider-b', 'Provider B', { disabled: true, disabledReason: 'Needs an API key' }),
];

describe('ModelPicker (on ui-v2 Select)', () => {
  it('empty list: connected says no models, disabled says no connection; root carries the identity class and passes props', () => {
    let node: HTMLDivElement | null = null;
    const { rerender } = render(<ModelPicker models={[]} selectedModel={null} onModelChange={vi.fn()} className="mine" id="mp" ref={(el) => { node = el; }} />);
    const root = node as unknown as HTMLDivElement;
    expect(root.textContent).toBe('No models found');
    expect(root.id).toBe('mp');
    expect(root.classList).toContain('abmex-ModelPicker');
    expect(root.classList).toContain('mine');
    rerender(<ModelPicker models={[]} selectedModel={null} onModelChange={vi.fn()} disabled />);
    expect(root.textContent).toBe('No connection — configure a provider in Settings…');
  });

  it('trigger shows the selected name or a placeholder; the placeholder says when nothing is usable', () => {
    const { rerender } = render(<ModelPicker models={models} selectedModel={models[1]!} onModelChange={vi.fn()} />);
    expect(screen.getByRole('button').textContent).toContain('model-a');
    rerender(<ModelPicker models={models} selectedModel={null} onModelChange={vi.fn()} />);
    expect(screen.getByRole('button').textContent).toContain('Select a model…');
    rerender(<ModelPicker models={models.map((x) => ({ ...x, disabled: true }))} selectedModel={null} onModelChange={vi.fn()} />);
    expect(screen.getByRole('button').textContent).toContain('No usable models — open Settings');
  });

  it('opens a grouped listbox (sorted by name, disabled reason shown) and reports the chosen model object', () => {
    const onModelChange = vi.fn();
    render(<ModelPicker models={models} selectedModel={null} onModelChange={onModelChange} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'ArrowDown' });
    const listbox = screen.getByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['model-a', 'model-b', 'model-d', 'model-eNeeds an API key']);
    expect(options[3]!.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByText('Provider A')).toBeTruthy();
    expect(screen.getByText('Provider B')).toBeTruthy();
    fireEvent.keyDown(options[2]!, { key: 'Enter' });
    fireEvent.keyUp(options[2]!, { key: 'Enter' });
    expect(onModelChange).toHaveBeenCalledWith(models[2]);
  });

  it('with renderModelAccessory: dialog of rows, accessory per model, arrows move focus, pressing a row selects and closes', () => {
    const onModelChange = vi.fn();
    render(
      <ModelPicker
        models={models}
        selectedModel={models[1]!}
        onModelChange={onModelChange}
        renderModelAccessory={(x) => (x.providerId === 'provider-a' ? <button type="button">{`effort ${x.displayName}`}</button> : null)}
      />,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'model-a — Select model' }), { key: 'Enter' });
    fireEvent.keyUp(screen.getByRole('button', { name: 'model-a — Select model' }), { key: 'Enter' });
    const dialog = screen.getByRole('dialog', { name: 'Select model' });
    expect(within(dialog).getAllByRole('button', { name: /^effort / }).map((b) => b.textContent)).toEqual(['effort model-a', 'effort model-b']);
    const rows = Array.from(dialog.querySelectorAll<HTMLElement>('[data-model-option]'));
    expect(rows.map((r) => r.dataset.modelOption)).toEqual(['model-a', 'model-b', 'model-d', 'model-e']);
    expect(rows[0]!.getAttribute('aria-current')).toBe('true');
    expect(rows[3]!.hasAttribute('disabled')).toBe(true);
    rows[0]!.focus();
    fireEvent.keyDown(rows[0]!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows[1]);
    fireEvent.keyDown(rows[1]!, { key: 'End' });
    expect(document.activeElement).toBe(rows[2]); // the disabled row is skipped
    fireEvent.keyDown(rows[2]!, { key: 'Enter' });
    fireEvent.keyUp(rows[2]!, { key: 'Enter' });
    expect(onModelChange).toHaveBeenCalledWith(models[2]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
