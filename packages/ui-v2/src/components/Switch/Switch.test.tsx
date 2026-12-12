// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { OrphanPartError } from '../../contract/contract';
import { FieldError } from '../FieldError';
import { Text } from '../Text';
import { Switch, SwitchButton, SwitchField } from './index';
import manifest from './Switch.manifest.json';

afterEach(cleanup);

const part = (container: HTMLElement, slot: string) => container.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;

describe('Switch (atom on RAC Switch)', () => {
  it('renders role switch with no provider; track and thumb are internal parts mirroring RAC state', async () => {
    const user = userEvent.setup();
    const { container } = render(<Switch>Wi-Fi</Switch>);
    expect(expectAnatomy(container, manifest)).toEqual(new Set(['switch', 'switch-track', 'switch-thumb']));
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

  it('Field and Button (RAC SwitchField, SwitchButton): the split form wires a description and an error to the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <>
        <Switch>Single</Switch>
        <Switch.Field isInvalid onChange={onChange}>
          <Switch.Button slotProps={{ track: { className: 'mine' } }}>Sync</Switch.Button>
          <Text slot="description">Uses mobile data.</Text>
          <FieldError>Turn sync on to continue.</FieldError>
        </Switch.Field>
      </>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(part(container, 'switch-field').tagName).toBe('DIV');
    expect(part(container, 'switch-button').tagName).toBe('LABEL');
    const input = screen.getByRole('switch', { name: 'Sync' });
    const described = input.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(expect.arrayContaining(['Uses mobile data.', 'Turn sync on to continue.']));
    const track = part(container, 'switch-button').querySelector<HTMLElement>('[data-slot="switch-track"]')!;
    expect(track.classList).toContain('mine');
    await user.click(screen.getByText('Sync'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(part(container, 'switch-field').hasAttribute('data-selected')).toBe(true);
    expect(track.hasAttribute('data-selected')).toBe(true);
  });

  it('Field: unstyled reaches its Button; the named exports are the dot parts', () => {
    const { container } = render(<Switch.Field unstyled className="mine"><Switch.Button>A</Switch.Button></Switch.Field>);
    expect(part(container, 'switch-field').getAttribute('class')).toBe('abmex-Switch-Field mine');
    expect(part(container, 'switch-button').getAttribute('class')).toBe('abmex-Switch-Button');
    expect(part(container, 'switch-thumb').getAttribute('class')).toBe('abmex-Switch-Thumb');
    expect(SwitchField).toBe(Switch.Field);
    expect(SwitchButton).toBe(Switch.Button);
  });

  it('Button outside a Field throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Switch.Button>x</Switch.Button>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
