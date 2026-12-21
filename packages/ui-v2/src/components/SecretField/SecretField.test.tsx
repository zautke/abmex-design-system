// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { SecretField } from './index';
import manifest from './SecretField.manifest.json';

afterEach(cleanup);

describe('SecretField (compound on TextField)', () => {
  it('labels the password input, describes it and names the toggle by the label', () => {
    const { container } = render(<SecretField label="API key" description="Local only." placeholder="sk-" />);
    expectAnatomy(container, manifest);
    const input = screen.getByLabelText('API key') as HTMLInputElement;
    expect(input.type).toBe('password');
    expect(input.placeholder).toBe('sk-');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
    expect(screen.getByText('Local only.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show API key' })).toBeTruthy();
    expect(container.querySelector('[data-slot="secret-field"]')!.classList).toContain('abmex-SecretField');
  });

  it('uncontrolled: the toggle swaps the input type and its own name, and reports the change', async () => {
    const user = userEvent.setup();
    const onRevealChange = vi.fn();
    render(<SecretField label="Key" onRevealChange={onRevealChange} />);
    await user.click(screen.getByRole('button', { name: 'Show Key' }));
    expect((screen.getByLabelText('Key') as HTMLInputElement).type).toBe('text');
    expect(onRevealChange).toHaveBeenLastCalledWith(true);
    await user.click(screen.getByRole('button', { name: 'Hide Key' }));
    expect((screen.getByLabelText('Key') as HTMLInputElement).type).toBe('password');
    expect(onRevealChange).toHaveBeenLastCalledWith(false);
  });

  it('defaultRevealed starts shown; controlled isRevealed follows the parent only', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SecretField label="Key" defaultRevealed />);
    expect((screen.getByLabelText('Key') as HTMLInputElement).type).toBe('text');
    rerender(<SecretField label="Key" isRevealed={false} />);
    await user.click(screen.getByRole('button', { name: 'Show Key' }));
    expect((screen.getByLabelText('Key') as HTMLInputElement).type).toBe('password');
  });

  it('autofill and spellcheck are off by default; the consumer value wins', () => {
    const { container, rerender } = render(<SecretField label="Key" />);
    const input = () => container.querySelector('input')!;
    expect([input().autocomplete, input().getAttribute('spellcheck')]).toEqual(['off', 'false']);
    rerender(<SecretField label="Key" autoComplete="current-password" />);
    expect(input().autocomplete).toBe('current-password');
  });

  it('unstyled reaches the reveal toggle and its glyph, and drops the internal layout classes', () => {
    render(<SecretField label="Key" unstyled />);
    const toggle = screen.getByRole('button', { name: 'Show Key' });
    expect(toggle.className).not.toMatch(/absolute|inset-y-0|w-8/);
    expect(toggle.className).not.toMatch(/\bh-\d|\bpx-|bg-/);
    expect(toggle.querySelector('svg')!.getAttribute('class') ?? '').not.toMatch(/size-/);
    expect(toggle.parentElement!.className).not.toMatch(/relative/);
  });

  it('is a TextField: value and onChange, onBlur and isDisabled pass through', async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    function Host() {
      const [value, setValue] = useState('');
      return <><SecretField label="Key" value={value} onChange={setValue} onBlur={onBlur} /><output>{value}</output></>;
    }
    const { container } = render(<Host />);
    await user.type(screen.getByLabelText('Key'), 'abc');
    expect(container.querySelector('output')!.textContent).toBe('abc');
    await user.tab();
    await user.tab();
    expect(onBlur).toHaveBeenCalled();
    cleanup();
    render(<SecretField label="Key" isDisabled />);
    expect((screen.getByLabelText('Key') as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Show Key' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
