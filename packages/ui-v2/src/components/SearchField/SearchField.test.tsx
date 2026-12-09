// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { SearchField } from './index';
import manifest from './SearchField.manifest.json';

afterEach(cleanup);

const Fixture = (props: Parameters<typeof SearchField>[0]) => (
  <SearchField {...props}>
    <SearchField.Label>Search</SearchField.Label>
    <SearchField.Input />
    <SearchField.Button>Clear</SearchField.Button>
    <SearchField.Description>Titles only.</SearchField.Description>
    <SearchField.FieldError>Too short.</SearchField.FieldError>
  </SearchField>
);

describe('SearchField (compound on RAC SearchField)', () => {
  it('renders every part with no provider; RAC wires label and description', () => {
    const { container } = render(<Fixture isInvalid />);
    expectAnatomy(container, manifest, { all: true });
    const input = screen.getByRole('searchbox', { name: 'Search' });
    expect(input.getAttribute('aria-describedby')).toContain(screen.getByText('Titles only.').id);
  });

  it('keyboard: typing, Enter submits, Escape clears; the clear Button gets RAC clear behaviour (CCC-7)', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onClear = vi.fn();
    render(<Fixture onSubmit={onSubmit} onClear={onClear} />);
    await user.tab();
    await user.keyboard('react{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('react');
    await user.keyboard('{Escape}');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('');
    await user.type(screen.getByRole('searchbox'), 'x');
    await user.click(screen.getByRole('button', { name: /Clear/ }));
    expect(onClear).toHaveBeenCalledTimes(2);
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<SearchField.Input />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
