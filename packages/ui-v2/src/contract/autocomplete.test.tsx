// @vitest-environment jsdom
// Autocomplete is RAC's, re-exported unchanged; this proves it drives ABMEX parts.
import { afterEach, describe, expect, it } from 'vitest';
import './__tests__/anatomy';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Autocomplete, useFilter } from '../components/Autocomplete';
import { Menu } from '../components/Menu';
import { SearchField } from '../components/SearchField';

afterEach(cleanup);

function Fixture() {
  const { contains } = useFilter({ sensitivity: 'base' });
  return (
    <Autocomplete filter={contains}>
      <SearchField aria-label="Commands"><SearchField.Input /></SearchField>
      <Menu aria-label="Results">
        <Menu.Item id="copy">Copy</Menu.Item>
        <Menu.Item id="cut">Cut</Menu.Item>
        <Menu.Item id="paste">Paste</Menu.Item>
      </Menu>
    </Autocomplete>
  );
}

describe('Autocomplete (RAC, unchanged) with ABMEX SearchField and Menu', () => {
  it('typing in the ABMEX field filters the ABMEX menu', async () => {
    const user = userEvent.setup();
    render(<Fixture />);
    await user.type(screen.getByRole('searchbox', { name: 'Commands' }), 'c');
    expect(screen.getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Copy', 'Cut']);
  });
});
