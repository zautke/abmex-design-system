// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { RemoveButton } from './index';
import manifest from './RemoveButton.manifest.json';

afterEach(cleanup);

describe('RemoveButton (compound on Button)', () => {
  it('is named by label, draws an X glyph and presses through Button', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const { container } = render(<RemoveButton label="Remove a.png" onPress={onPress} className="mine absolute" />);
    expectAnatomy(container, manifest);
    const button = screen.getByRole('button', { name: 'Remove a.png' });
    expect(button.classList).toContain('abmex-RemoveButton');
    expect(button.classList).toContain('mine');
    expect(button.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    await user.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('unstyled also drops the glyph size', () => {
    render(<RemoveButton label="Remove file" unstyled />);
    const svg = screen.getByRole('button', { name: 'Remove file' }).querySelector('svg')!;
    expect(svg.getAttribute('class') ?? '').not.toMatch(/size-/);
  });

  it('a caller class wins the default size; isDisabled blocks the press; unstyled drops the defaults', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<><RemoveButton label="Big" className="size-8" /><RemoveButton label="Off" isDisabled onPress={onPress} /><RemoveButton label="Bare" unstyled /></>);
    const big = screen.getByRole('button', { name: 'Big' });
    expect(big.classList).toContain('size-8');
    expect(big.classList).not.toContain('size-6');
    await user.click(screen.getByRole('button', { name: 'Off' }));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Bare' }).classList).not.toContain('rounded-full');
  });
});
