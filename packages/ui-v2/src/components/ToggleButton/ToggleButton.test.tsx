// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ToggleButton } from './index';
import manifest from './ToggleButton.manifest.json';

afterEach(cleanup);

describe('ToggleButton (atom on RAC ToggleButton)', () => {
  it('renders aria-pressed with no provider; recipe defaults to outline', () => {
    const { container } = render(<ToggleButton>Bold</ToggleButton>);
    expectAnatomy(container, manifest, { all: true });
    const button = screen.getByRole('button', { name: 'Bold' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.classList).toContain('border-border');
  });

  it('keyboard: Space and Enter toggle; controlled veto', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<><ToggleButton>Free</ToggleButton><ToggleButton isSelected={false} onChange={onChange}>Held</ToggleButton></>);
    await user.tab();
    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Free' }).getAttribute('aria-pressed')).toBe('true');
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Held' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('iconOnly is square and leaves no attribute; the default is unchanged', () => {
    render(<><ToggleButton iconOnly aria-label="Wrap"><svg aria-hidden /></ToggleButton><ToggleButton>Bold</ToggleButton></>);
    const icon = screen.getByRole('button', { name: 'Wrap' });
    expect(icon.classList).toContain('aspect-square');
    expect(icon.classList).toContain('px-0');
    expect(icon.classList).not.toContain('px-3');
    expect(icon.getAttributeNames().map((name) => name.toLowerCase())).not.toContain('icononly');
    expect(screen.getByRole('button', { name: 'Bold' }).classList).toContain('px-3');
  });
});
