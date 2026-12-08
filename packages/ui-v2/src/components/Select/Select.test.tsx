// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ListBox } from '../ListBox';
import { Select, type SelectProps } from './index';
import manifest from './Select.manifest.json';

afterEach(cleanup);

const Fixture = (props: SelectProps) => (
  <form>
    <Select name="fruit" placeholder="Pick one" {...props}>
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Description>Seasonal only.</Select.Description>
      <Select.FieldError>Choose a fruit.</Select.FieldError>
      <Select.Popover>
        <Select.ListBox>
          <ListBox.Item id="lemon">Lemon</ListBox.Item>
          <ListBox.Item id="lime">Lime</ListBox.Item>
        </Select.ListBox>
      </Select.Popover>
    </Select>
  </form>
);

describe('Select (compound on RAC Select)', () => {
  it('renders closed with no provider: label, trigger, value, indicator, description wired by RAC (CF-27, CF-29)', () => {
    render(<Fixture />);
    const trigger = screen.getByRole('button', { name: /Fruit/ });
    expect(trigger.textContent).toContain('Pick one');
    expect(trigger.getAttribute('aria-describedby')).toContain(screen.getByText('Seasonal only.').id);
    expect(trigger.classList).toContain('abmex-Button');
    expect(trigger.classList).toContain('abmex-Select-Trigger');
  });

  it('keyboard: Enter opens, arrows move, Enter selects and closes, the value shows, FormData carries it; union of parts equals the manifest', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = render(<Fixture isInvalid onSelectionChange={onSelectionChange} />);
    await user.tab();
    await user.keyboard('{Enter}');
    const listbox = screen.getByRole('listbox');
    expectAnatomy(document.body, manifest, { all: true });
    expect(document.querySelector('[data-slot="select-indicator"]')!.hasAttribute('data-open')).toBe(true);
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(within(listbox).getByRole('option', { name: 'Lime' }));
    await user.keyboard('{Enter}');
    expect(onSelectionChange).toHaveBeenCalledWith('lime');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('button', { name: /Fruit/ }).textContent).toContain('Lime');
    expect(new FormData(container.querySelector('form')!).get('fruit')).toBe('lime');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const element of [<Select.Label>x</Select.Label>, <Select.Trigger>x</Select.Trigger>, <Select.Value />, <Select.Indicator />]) {
      expect(() => render(element)).toThrow(OrphanPartError);
      cleanup();
    }
    quiet.mockRestore();
  });
});
