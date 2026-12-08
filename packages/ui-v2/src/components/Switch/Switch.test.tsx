// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Switch } from './index';
import manifest from './Switch.manifest.json';

afterEach(cleanup);

const part = (container: HTMLElement, slot: string) => container.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;

describe('Switch (atom on RAC Switch)', () => {
  it('renders role switch with no provider; track and thumb are internal parts mirroring RAC state', async () => {
    const user = userEvent.setup();
    const { container } = render(<Switch>Wi-Fi</Switch>);
    expectAnatomy(container, manifest, { all: true });
    const input = screen.getByRole('switch', { name: 'Wi-Fi' });
    await user.click(screen.getByText('Wi-Fi'));
    expect(input).toHaveProperty('checked', true);
    expect(part(container, 'switch-track').hasAttribute('data-selected')).toBe(true);
    expect(part(container, 'switch-thumb').hasAttribute('data-selected')).toBe(true);
  });

  it('keyboard: Tab focuses it, Space toggles, Tab leaves; controlled veto', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<><Switch isSelected={false} onChange={onChange}>Sync</Switch><button type="button">After</button></>);
    await user.tab();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('switch')).toHaveProperty('checked', false);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('slotProps.track and slotProps.thumb (OD-2); unstyled keeps identity only', () => {
    const { container } = render(<Switch unstyled slotProps={{ track: { className: 't' }, thumb: () => ({ title: 'thumb' }) }}>X</Switch>);
    expect(part(container, 'switch-track').getAttribute('class')).toBe('abmex-Switch-Track t');
    expect(part(container, 'switch-thumb').getAttribute('title')).toBe('thumb');
    expect(part(container, 'switch').getAttribute('class')).toBe('abmex-Switch');
  });
});
