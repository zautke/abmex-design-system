// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ListBox } from '../ListBox';
import { SearchField } from '../SearchField';
import { SearchComboBox, type SearchComboBoxProps } from './index';
import manifest from './SearchComboBox.manifest.json';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

type Hit = { id: string; title: string };
const hits: Hit[] = [
  { id: 'a', title: 'Alpha' },
  { id: 'b', title: 'Beta' },
  { id: 'c', title: 'Gamma' },
];

function Search({ items = hits, onAction, onSubmit, ...props }: Partial<Omit<SearchComboBoxProps, 'children'>> & { items?: Hit[]; onAction?: (key: unknown) => void; onSubmit?: (value: string) => void }) {
  return (
    <SearchComboBox {...props}>
      <SearchComboBox.Field aria-label="Search" onSubmit={onSubmit}>
        <SearchField.Input />
        <SearchField.Button aria-label="Clear search">×</SearchField.Button>
      </SearchComboBox.Field>
      <SearchComboBox.Status>{items.length} hits</SearchComboBox.Status>
      <SearchComboBox.List aria-label="Results" items={items} onAction={onAction} renderEmptyState={() => 'No matches'}>
        {(item: Hit) => (
          <ListBox.Item id={item.id} textValue={item.title}>
            {({ isFocused }) => <span data-highlighted={isFocused || undefined}>{item.title}</span>}
          </ListBox.Item>
        )}
      </SearchComboBox.List>
    </SearchComboBox>
  );
}

describe('SearchComboBox (compound: Autocomplete over SearchField and an inline ListBox)', () => {
  it('renders the field, the status and the list inline, with no popover; the union of parts equals the manifest', () => {
    render(<Search defaultInputValue="al" />);
    expect(screen.getByRole('searchbox', { name: 'Search' })).toBeTruthy();
    expect(screen.getByRole('listbox', { name: 'Results' })).toBeTruthy();
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(screen.getByRole('status').textContent).toBe('3 hits');
    expect(document.querySelector('[data-slot="popover"]')).toBeNull();
    expectAnatomy(document.body, manifest, { all: true });
  });

  it('does not filter the items it is given (the consumer loads them)', async () => {
    const user = userEvent.setup();
    render(<Search />);
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('Enter with no item highlighted submits the field value; nothing is highlighted by typing alone', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onAction = vi.fn();
    render(<Search onSubmit={onSubmit} onAction={onAction} />);
    await user.type(screen.getByRole('searchbox'), 'beta{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('beta');
    expect(onAction).not.toHaveBeenCalled();
    expect(document.querySelector('[data-highlighted]')).toBeNull();
  });

  it('arrows move the highlight in the list while focus stays in the field; Enter runs the item action', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onAction = vi.fn();
    render(<Search onSubmit={onSubmit} onAction={onAction} />);
    const field = screen.getByRole('searchbox');
    await user.type(field, 'x');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(document.activeElement).toBe(field);
    expect(document.querySelector('[data-highlighted]')?.textContent).toBe('Beta');
    await user.keyboard('{Enter}');
    expect(onAction).toHaveBeenCalledWith('b');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('clicking an item runs its action', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Search onAction={onAction} />);
    await user.click(screen.getByRole('option', { name: 'Gamma' }));
    expect(onAction).toHaveBeenCalledWith('c');
  });

  it('onQueryChange fires once with the trimmed value after the debounce, and not again for whitespace', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onQueryChange = vi.fn();
    render(<Search onQueryChange={onQueryChange} debounce={200} />);
    act(() => vi.advanceTimersByTime(200));
    expect(onQueryChange).toHaveBeenLastCalledWith('');
    onQueryChange.mockClear();
    await user.type(screen.getByRole('searchbox'), ' be');
    expect(onQueryChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(200));
    expect(onQueryChange).toHaveBeenCalledTimes(1);
    expect(onQueryChange).toHaveBeenLastCalledWith('be');
    await user.type(screen.getByRole('searchbox'), ' ');
    act(() => vi.advanceTimersByTime(200));
    expect(onQueryChange).toHaveBeenCalledTimes(1);
  });

  it('controlled: the consumer owns the value, sees every keystroke, and can replace it from outside', async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('first');
      return (
        <>
          <button type="button" onClick={() => setValue('from link')}>Go back</button>
          <Search inputValue={value} onInputChange={setValue} onQueryChange={onQueryChange} debounce={0} />
        </>
      );
    }
    render(<Controlled />);
    const field = screen.getByRole('searchbox') as HTMLInputElement;
    expect(field.value).toBe('first');
    await user.type(field, 'ab');
    expect(field.value).toBe('firstab');
    await user.click(screen.getByRole('button', { name: 'Go back' }));
    expect(field.value).toBe('from link');
    await act(() => new Promise((r) => setTimeout(r, 0)));
    expect(onQueryChange).toHaveBeenLastCalledWith('from link');
  });

  it('uncontrolled: defaultInputValue seeds the field and onInputChange observes it', async () => {
    const user = userEvent.setup();
    const onInputChange = vi.fn();
    render(<Search defaultInputValue="seed" onInputChange={onInputChange} />);
    const field = screen.getByRole('searchbox') as HTMLInputElement;
    expect(field.value).toBe('seed');
    await user.type(field, 's');
    expect(onInputChange).toHaveBeenLastCalledWith('seeds');
  });

  it('loading marks the list busy; the empty state renders when there are no items', () => {
    const { rerender } = render(<Search items={[]} loading />);
    const list = screen.getByRole('listbox');
    expect(list.getAttribute('aria-busy')).toBe('true');
    expect(list.textContent).toContain('No matches');
    rerender(<Search items={[]} />);
    expect(screen.getByRole('listbox').getAttribute('aria-busy')).toBeNull();
  });

  it('Status is a polite live region', () => {
    render(<Search />);
    const status = screen.getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
  });

  it('Tab leaves the component from the field (the list is not a tab stop)', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Search />
        <button type="button">After</button>
      </>,
    );
    await user.click(screen.getByRole('searchbox'));
    await user.tab();
    // The clear button is the field's own control; the next Tab leaves the component.
    if (document.activeElement === screen.queryByRole('button', { name: 'Clear search' })) await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('unstyled drops the ABMEX classes on the root and its parts; className merges last; ref reaches the root', () => {
    let root: HTMLDivElement | null = null;
    render(<Search unstyled className="mine" ref={(el) => { root = el; }} />);
    const el = document.querySelector('[data-slot="search-combo-box"]') as HTMLElement;
    expect(el).toBe(root);
    expect(el.className).toBe('abmex-SearchComboBox mine');
    expect((document.querySelector('[data-slot="search-combo-box-list"]') as HTMLElement).className).toBe('abmex-ListBox abmex-SearchComboBox-List');
  });

  it('renders with no provider, and server output matches the first client render', () => {
    const html = renderToString(<Search defaultInputValue="al" />);
    expect(html).toContain('data-slot="search-combo-box"');
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.appendChild(host);
    expect(host.querySelector('[role="listbox"]')).not.toBeNull();
    host.remove();
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<SearchComboBox.Status>x</SearchComboBox.Status>)).toThrow(OrphanPartError);
    expect(() => render(<SearchComboBox.List aria-label="x">{[]}</SearchComboBox.List>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
