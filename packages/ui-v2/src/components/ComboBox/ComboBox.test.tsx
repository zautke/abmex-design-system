// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ListBox } from '../ListBox';
import { ComboBox } from './index';
import manifest from './ComboBox.manifest.json';

afterEach(cleanup);

describe('ComboBox (compound on RAC ComboBox)', () => {
  it('typing filters and opens; arrows and Enter select; the union of parts equals the manifest; FormData', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <form>
        <ComboBox name="city" onSelectionChange={onSelectionChange} isInvalid>
          <ComboBox.Label>City</ComboBox.Label>
          <ComboBox.Input />
          <ComboBox.Button>▾</ComboBox.Button>
          <ComboBox.Value />
          <ComboBox.Description>Where you live.</ComboBox.Description>
          <ComboBox.FieldError>Pick a city.</ComboBox.FieldError>
          <ComboBox.Popover>
            <ComboBox.ListBox>
              <ListBox.Item id="lisbon">Lisbon</ListBox.Item>
              <ListBox.Item id="london">London</ListBox.Item>
              <ListBox.Item id="paris">Paris</ListBox.Item>
            </ComboBox.ListBox>
          </ComboBox.Popover>
        </ComboBox>
      </form>,
    );
    await user.click(screen.getByRole('combobox', { name: 'City' }));
    await user.keyboard('l');
    expectAnatomy(document.body, manifest, { all: true });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Lisbon', 'London']);
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onSelectionChange).toHaveBeenLastCalledWith('london');
    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe('London');
    expect(new FormData(container.querySelector('form')!).get('city')).toBe('london');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ComboBox.Input />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
