// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { CEVSearch, type CEVSearchProps } from './index';
import { fakeClient, formatScore, HITS, respond } from './fixtures';
import manifest from './CEVSearch.manifest.json';

afterEach(cleanup);

const options = () => screen.queryAllByRole('option');
const mount = (props: Partial<CEVSearchProps> = {}) => {
  const client = fakeClient();
  const view = render(<CEVSearch client={client} debounce={0} {...props} />);
  return { client, ...view };
};

describe('CEVSearch (compound over SearchComboBox; the client is injected)', () => {
  it('exports the component, its recipe and the default modes', () => {
    expect(Object.keys(entry).sort()).toEqual(['CEVSearch', 'CEV_SEARCH_MODES', 'cevSearchVariants']);
  });

  it('inline: typing sends one request in the selected mode and lists the hits as options (CF-02, CF-27)', async () => {
    const user = userEvent.setup();
    const { client, container } = mount({ formatScore, recent: ['roux'], limit: 3 });
    expect(container.querySelector('[data-slot="cev-search"]')!.getAttribute('data-presentation')).toBe('inline');
    expect(screen.getByRole('group', { name: 'Recent' })).toBeTruthy();
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'citrate');
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(client.requests.at(-1)).toEqual({ query: 'citrate', mode: 'hybrid', limit: 3 });
    expect(screen.getByRole('option', { name: /Sodium citrate ratios/ }).querySelector('mark')!.textContent).toBe('Sodium citrate');
    expect(screen.getByRole('status').textContent).toBe('top 3 hits · hybrid · 12 ms');
    expect(options()[0]!.textContent).toContain('100%');
    expect(screen.queryByRole('group', { name: 'Recent' })).toBeNull();
    expect(expectAnatomy(container, manifest)).toEqual(new Set(['cev-search', 'cev-search-modes']));
  });

  it('the mode switch sends the same query in the new mode; an application mode maps to its clientMode', async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();
    const { client } = mount({
      onModeChange,
      modes: [
        { id: 'hybrid', label: 'Hybrid', clientMode: 'hybrid' },
        { id: 'fulltext', label: 'Full-text', hint: 'Exact keywords', clientMode: 'fulltext' },
        { id: 'graph', label: 'Graph', clientMode: 'hybrid' },
      ],
    });
    await user.type(screen.getByRole('searchbox'), 'a');
    await waitFor(() => expect(client.requests).toHaveLength(1));
    await user.click(screen.getByRole('radio', { name: 'Full-text' }));
    await waitFor(() => expect(client.requests.at(-1)!.mode).toBe('fulltext'));
    expect(onModeChange).toHaveBeenLastCalledWith('fulltext');
    await user.click(screen.getByRole('radio', { name: 'Graph' }));
    await waitFor(() => expect(client.requests.at(-1)!.mode).toBe('hybrid'));
    expect(onModeChange).toHaveBeenLastCalledWith('graph');
  });

  it('one mode hides the switch', () => {
    mount({ modes: [{ id: 'fulltext', label: 'Full-text', clientMode: 'fulltext' }] });
    expect(screen.queryByRole('radiogroup')).toBeNull();
  });

  it('arrows highlight a hit while focus stays in the field; Enter picks it; Enter with none submits', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onSubmit = vi.fn();
    mount({ onAction, onSubmit });
    const field = screen.getByRole('searchbox');
    await user.type(field, ' roux ');
    await waitFor(() => expect(options()).toHaveLength(3));
    await user.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('roux');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(document.activeElement).toBe(field);
    // The highlighted card is marked and its highlight is a step above the overlay colour.
    const highlighted = document.querySelector('[data-slot="search-result-card"][data-highlighted]')!;
    expect(highlighted.textContent).toContain('Emulsifying salts');
    expect(highlighted.className).toContain('data-highlighted:bg-surface-3');
    await user.keyboard('{Enter}');
    expect(onAction).toHaveBeenCalledWith(HITS[1], { position: 2, query: 'roux', mode: 'hybrid' });
    await user.click(options()[2]!);
    expect(onAction).toHaveBeenLastCalledWith(HITS[2], { position: 3, query: 'roux', mode: 'hybrid' });
  });

  it('a degraded answer shows the warning beside the hits', async () => {
    const user = userEvent.setup();
    const client = fakeClient(() => ({ mode: 'fulltext', degraded: { reason: 'no_active_space', warning: 'No embedding space is active — showing keyword results' } }));
    render(<CEVSearch client={client} debounce={0} />);
    await user.type(screen.getByRole('searchbox'), 'a');
    await waitFor(() => expect(options()).toHaveLength(3));
    const notice = document.querySelector('[data-slot="cev-search-notice"]')!;
    expect(notice.textContent).toBe('No embedding space is active — showing keyword results');
    expect(notice.getAttribute('data-tone')).toBe('warning');
  });

  it('negative: a failure shows the message with Retry outside the list, and no hits; Retry sends it again', async () => {
    const user = userEvent.setup();
    let fail = true;
    const client = fakeClient(() => (fail ? new Error('HTTP 503') : {}));
    render(<CEVSearch client={client} debounce={0} />);
    await user.type(screen.getByRole('searchbox'), 'a');
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Search failed');
    expect(alert.textContent).toContain('HTTP 503');
    expect(options()).toHaveLength(0);
    expect(screen.getByRole('listbox').contains(alert)).toBe(false);
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('a merged client with one failed source: the failure is named beside the hits of the others', async () => {
    const user = userEvent.setup();
    const client = fakeClient(() => ({ sources: { export: { error: 'HTTP 500' }, chat: {} } }));
    render(<CEVSearch client={client} debounce={0} />);
    await user.type(screen.getByRole('searchbox'), 'a');
    await waitFor(() => expect(options()).toHaveLength(3));
    const alert = document.querySelector('[data-slot="cev-search-sources"]')!;
    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.textContent).toBe('Search failedexport: HTTP 500Retry');
    // Retry asks again and leaves the caret in the field, not on <body>.
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(client.requests).toHaveLength(2));
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
  });

  it('negative: a failed source with no hits from the others is not reported as "no matches"', async () => {
    const user = userEvent.setup();
    render(<CEVSearch client={fakeClient(() => ({ hits: [], sources: { export: { error: 'HTTP 500' }, chat: {} } }))} debounce={0} />);
    await user.type(screen.getByRole('searchbox'), 'a');
    await waitFor(() => expect(document.querySelector('[data-slot="cev-search-sources"]')).not.toBeNull());
    expect(document.querySelector('[data-slot="cev-search-empty"]')).toBeNull();
  });

  it('no matches: the empty text names the query', async () => {
    const user = userEvent.setup();
    render(<CEVSearch client={fakeClient(() => ({ hits: [] }))} debounce={0} />);
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect((await screen.findByText('No matches for “zzz”.')).getAttribute('data-slot')).toBe('cev-search-empty');
  });

  it('a recent query fills the field, or goes to onRecentSelect', async () => {
    const user = userEvent.setup();
    const { client } = mount({ recent: ['roux', 'citrate'] });
    await user.click(screen.getByRole('button', { name: 'citrate' }));
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('citrate');
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
    await waitFor(() => expect(client.requests.at(-1)!.query).toBe('citrate'));
    cleanup();
    const onRecentSelect = vi.fn();
    mount({ recent: ['roux'], onRecentSelect });
    await user.click(screen.getByRole('button', { name: 'roux' }));
    expect(onRecentSelect).toHaveBeenCalledWith('roux');
  });

  it('renderHit replaces the default card and gets the density and the highlight', async () => {
    const user = userEvent.setup();
    mount({ density: 'verbose', renderHit: (hit, state) => <span data-testid="custom">{hit.id}:{state.density}:{String(state.highlighted)}</span> });
    await user.type(screen.getByRole('searchbox'), 'a');
    await waitFor(() => expect(screen.getAllByTestId('custom')).toHaveLength(3));
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByTestId('custom').map((node) => node.textContent)).toEqual(['m1:verbose:true', 'm2:verbose:false', 'm3:verbose:false']);
  });

  it('modal: closed renders nothing and sends nothing; open shows the same body in a dialog; Escape closes', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const client = fakeClient();
    const { rerender } = render(<CEVSearch presentation="modal" isOpen={false} onOpenChange={onOpenChange} client={client} debounce={0} defaultInputValue="a" />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(client.requests).toHaveLength(0);
    rerender(<CEVSearch presentation="modal" isOpen onOpenChange={onOpenChange} client={client} debounce={0} defaultInputValue="a" />);
    const dialog = await screen.findByRole('dialog', { name: 'Search' });
    expect(dialog.querySelector('[data-slot="cev-search"]')!.getAttribute('data-presentation')).toBe('modal');
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
    await user.click(screen.getByRole('button', { name: 'Close search' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    onOpenChange.mockClear();
    await user.keyboard('{Escape}{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('without a client the caller drives it: data, state, error and onRetry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const request = { query: 'a', mode: 'hybrid' as const };
    const { rerender } = render(<CEVSearch defaultInputValue="a" data={respond(request)} />);
    expect(options()).toHaveLength(3);
    rerender(<CEVSearch defaultInputValue="a" state="error" error={new Error('down')} onRetry={onRetry} />);
    expect(options()).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('unstyled drops the ABMEX classes; className, slotProps and labels apply (CF-07, CF-10)', async () => {
    const user = userEvent.setup();
    const { container } = mount({ unstyled: true, className: 'mine', slotProps: { input: { className: 'mine-input' }, list: { className: 'mine-list' } }, labels: { field: 'Find', placeholder: 'Find a message' } });
    expect(container.querySelector('[data-slot="cev-search"]')!.className).toBe('abmex-CEVSearch mine');
    const field = screen.getByRole('searchbox', { name: 'Find' });
    expect(field.getAttribute('placeholder')).toBe('Find a message');
    expect(field.className).toContain('mine-input');
    expect(field.className).not.toContain('rounded');
    await user.type(field, 'a');
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(screen.getByRole('listbox').className).toContain('mine-list');
  });

  it('the clear button shows only with text, empties the field and keeps the caret there', async () => {
    const user = userEvent.setup();
    mount();
    const field = screen.getByRole('searchbox') as HTMLInputElement;
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    await user.type(field, 'a');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(field);
    await waitFor(() => expect(options()).toHaveLength(0));
  });

  it('an option is named by its title and described by its snippet, not by the whole card', async () => {
    const client = fakeClient();
    render(<CEVSearch client={client} debounce={0} defaultInputValue="a" formatScore={formatScore} />);
    const option = await screen.findByRole('option', { name: 'Sodium citrate ratios' });
    expect(document.getElementById(option.getAttribute('aria-describedby')!)!.textContent).toBe(HITS[0]!.snippet.text);
  });

  it('a compact card cuts a long snippet around its first match, never inside one; verbose shows all of it', async () => {
    const marked = `${'before '.repeat(100)}<mark>needle</mark> ${'after '.repeat(100)}`;
    const long = { ...HITS[0]!, snippet: { text: marked.replace(/<.?mark>/g, ''), marked } };
    const client = fakeClient(() => ({ hits: [long] }));
    const { rerender } = render(<CEVSearch client={client} debounce={0} defaultInputValue="a" />);
    const snippet = () => document.querySelector('[data-slot="search-result-card-snippet"]')!;
    await waitFor(() => expect(options()).toHaveLength(1));
    expect(snippet().textContent!.length).toBeLessThan(300);
    expect(snippet().textContent!.indexOf('needle')).toBeLessThan(45);
    expect(snippet().querySelector('mark')!.textContent).toBe('needle');
    expect(snippet().textContent).toMatch(/^….*…$/);
    rerender(<CEVSearch client={client} debounce={0} defaultInputValue="a" density="verbose" />);
    expect(snippet().textContent).toBe(long.snippet.text);
    // A text that fits, whose match the two-line clamp would hide, starts near the match too.
    cleanup();
    render(<CEVSearch client={fakeClient(() => ({ hits: [{ ...HITS[0]!, snippet: { text: '', marked: `${'before '.repeat(25)}<mark>needle</mark>` } }] }))} debounce={0} defaultInputValue="a" />);
    await waitFor(() => expect(options()).toHaveLength(1));
    expect(snippet().textContent!.indexOf('needle')).toBeLessThan(35);
    // The cut lands inside a match: the match stays whole and no delimiter shows.
    const edge = { ...HITS[0]!, snippet: { text: '', marked: `<mark>x</mark>${'y'.repeat(262)}<mark>straddles</mark>${'z'.repeat(50)}` } };
    cleanup();
    render(<CEVSearch client={fakeClient(() => ({ hits: [edge] }))} debounce={0} defaultInputValue="a" />);
    await waitFor(() => expect(options()).toHaveLength(1));
    expect([...snippet().querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['x', 'straddles']);
    expect(snippet().textContent).not.toContain('<');
  });

  it('the summary says "top" only when there is more, and its timing is not read aloud', async () => {
    const { rerender } = render(<CEVSearch client={fakeClient(() => ({ hasMore: false }))} debounce={0} limit={3} defaultInputValue="a" />);
    const status = () => document.querySelector('[data-slot="search-combo-box-status"], [role="status"]')!;
    await waitFor(() => expect(status().textContent).toBe('3 hits · hybrid · 12 ms'));
    expect(status().querySelector('[aria-hidden="true"]')!.textContent).toBe(' · 12 ms');
    rerender(<CEVSearch key="more" client={fakeClient(() => ({ hasMore: true }))} debounce={0} limit={3} defaultInputValue="a" />);
    await waitFor(() => expect(status().textContent).toBe('top 3 hits · hybrid · 12 ms'));
  });

  it('a failure is announced by its alert only, not by the status as well', async () => {
    render(<CEVSearch client={fakeClient(() => new Error('down'))} debounce={0} defaultInputValue="a" />);
    await screen.findByRole('alert');
    expect(screen.getAllByText('Search failed')).toHaveLength(1);
  });

  it('Show more asks for more from the top, keeps the rows, stops at maxLimit; without maxLimit there is none', async () => {
    const user = userEvent.setup();
    const many = (count: number) => Array.from({ length: count }, (_, i) => ({ ...HITS[0]!, id: `h${i}` }));
    const client = fakeClient((request) => ({ hits: many(request.limit!), hasMore: true }));
    render(<CEVSearch client={client} debounce={0} limit={2} maxLimit={5} defaultInputValue="a" />);
    await waitFor(() => expect(options()).toHaveLength(2));
    await user.click(screen.getByRole('button', { name: 'Show more' }));
    expect(options().length).toBeGreaterThanOrEqual(2);
    await waitFor(() => expect(options()).toHaveLength(4));
    await user.click(screen.getByRole('button', { name: 'Show more' }));
    await waitFor(() => expect(options()).toHaveLength(5));
    expect(client.requests.map((request) => [request.limit, request.offset])).toEqual([[2, undefined], [4, undefined], [5, undefined]]);
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
    cleanup();
    render(<CEVSearch client={client} debounce={0} limit={2} defaultInputValue="a" />);
    await waitFor(() => expect(options()).toHaveLength(2));
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
  });

  it('groupBy lists hits under one heading per group, in the order of the best hit; Enter still picks the hit by its rank', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const hits = [{ ...HITS[0]!, id: 'a1', title: 'Cheese' }, { ...HITS[1]!, id: 'b1', title: 'Salts' }, { ...HITS[2]!, id: 'a2', title: 'Cheese' }];
    render(<CEVSearch client={fakeClient(() => ({ hits }))} debounce={0} defaultInputValue="a" groupBy={(hit) => ({ id: hit.title, title: hit.title })} onAction={onAction} />);
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(screen.getAllByRole('group').filter((group) => group.dataset.slot === 'list-box-section' || group.className.includes('CEVSearch-Group')).map((group) => group.querySelectorAll('[role="option"]').length)).toEqual([2, 1]);
    expect([...document.querySelectorAll('[data-slot="cev-search-group-header"]')].map((header) => header.textContent)).toEqual(['Cheese2', 'Salts1']);
    // The card does not repeat the heading, and the option keeps its name.
    expect(document.querySelector('[data-slot="search-result-card-title"]')).toBeNull();
    expect(screen.getAllByRole('option', { name: 'Cheese' })).toHaveLength(2);
    await user.click(screen.getByRole('searchbox'));
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onAction).toHaveBeenCalledWith(hits[2], { position: 3, query: 'a', mode: 'hybrid' });
  });

  it('an empty answer offers the other modes and clearing the filters, beside the list; the caret stays in the field', async () => {
    const user = userEvent.setup();
    const onClearFilters = vi.fn();
    const client = fakeClient((request) => (request.mode === 'semantic' ? {} : { hits: [] }));
    render(<CEVSearch client={client} debounce={0} defaultInputValue="zzz" activeFilters={[{ id: 'role', label: 'Assistant' }]} onClearFilters={onClearFilters} />);
    await user.click(await screen.findByRole('button', { name: 'Clear filters' }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Search in Hybrid' })).toBeNull();
    expect(screen.getByRole('listbox').contains(screen.getByRole('button', { name: 'Search in Semantic' }))).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Search in Semantic' }));
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
  });

  it('toolbar and active filters: the tags remove one filter; without onRemoveFilter they cannot be removed', async () => {
    const user = userEvent.setup();
    const onRemoveFilter = vi.fn();
    const filters = [{ id: 'role', label: 'Assistant' }, { id: 'after', label: 'Since May' }];
    const { rerender } = render(<CEVSearch client={fakeClient()} toolbar={<button type="button">Date</button>} activeFilters={filters} onRemoveFilter={onRemoveFilter} />);
    expect(screen.getByRole('button', { name: 'Date' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^Remove filter Since May/ }));
    expect(onRemoveFilter).toHaveBeenCalledWith('after');
    rerender(<CEVSearch client={fakeClient()} activeFilters={filters} />);
    expect(screen.queryByRole('button', { name: /^Remove filter/ })).toBeNull();
    expect(screen.getByText('Assistant')).toBeTruthy();
  });

  it('getHref makes a hit a link; a hit without one is a plain option', async () => {
    render(<CEVSearch client={fakeClient()} debounce={0} defaultInputValue="a" getHref={(hit) => (hit.id === 'm1' ? '/c/1?msg=m1' : undefined)} />);
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(options()[0]!.getAttribute('href') ?? options()[0]!.dataset.href).toBe('/c/1?msg=m1');
    expect(options()[1]!.getAttribute('href') ?? options()[1]!.dataset.href ?? null).toBeNull();
  });

  it('hits of an earlier query are marked while the next one loads', async () => {
    const user = userEvent.setup();
    let count = 0;
    const client = { search: (request: Parameters<typeof respond>[0]) => (count++ === 0 ? Promise.resolve(respond(request)) : new Promise<never>(() => undefined)) };
    render(<CEVSearch client={client} debounce={0} defaultInputValue="a" />);
    await waitFor(() => expect(options()).toHaveLength(3));
    expect(screen.getByRole('listbox').dataset.stale).toBeUndefined();
    await user.type(screen.getByRole('searchbox'), 'b');
    expect(screen.getByRole('listbox').dataset.stale).toBe('true');
    expect(options()).toHaveLength(3);
  });

  it('a stale hit is reported with the query it answered, not the one being typed', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    let count = 0;
    const client = { search: (request: Parameters<typeof respond>[0]) => (count++ === 0 ? Promise.resolve(respond(request)) : new Promise<never>(() => undefined)) };
    render(<CEVSearch client={client} debounce={0} defaultInputValue="a" onAction={onAction} />);
    await waitFor(() => expect(options()).toHaveLength(3));
    await user.type(screen.getByRole('searchbox'), 'b');
    await waitFor(() => expect(count).toBe(2));
    await user.click(options()[0]!);
    expect(onAction).toHaveBeenCalledWith(HITS[0], { position: 1, query: 'a', mode: 'hybrid' });
  });

  it('the caret returns to the field when Show more or the last filter tag goes away', async () => {
    const user = userEvent.setup();
    const many = (n: number) => Array.from({ length: n }, (_, i) => ({ ...HITS[0]!, id: `h${i}` }));
    render(<CEVSearch client={fakeClient((request) => ({ hits: many(request.limit!), hasMore: true }))} debounce={0} limit={2} maxLimit={4} defaultInputValue="a" />);
    (await screen.findByRole('button', { name: 'Show more' })).focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull());
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
    cleanup();
    const Demo = () => {
      const [tags, setTags] = useState([{ id: 'x', label: 'X' }]);
      return <CEVSearch client={fakeClient()} activeFilters={tags} onRemoveFilter={() => setTags([])} />;
    };
    render(<Demo />);
    await user.click(screen.getByRole('button', { name: /^Remove filter X/ }));
    expect(screen.queryByText('X')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
  });

  it('retrying a failed source keeps the hits when the whole request fails', async () => {
    const user = userEvent.setup();
    let count = 0;
    const client = fakeClient(() => (count++ === 0 ? { sources: { export: { error: 'HTTP 500' }, chat: {} } } : new Error('down')));
    render(<CEVSearch client={client} debounce={0} defaultInputValue="a" />);
    await user.click(await screen.findByRole('button', { name: 'Retry' }));
    await screen.findByText('down');
    expect(options()).toHaveLength(3);
  });

  it('a heading that changes to the hit title updates the cards under it', async () => {
    const client = fakeClient(() => ({ hits: [HITS[0]!] }));
    const at = (title: string) => <CEVSearch client={client} debounce={0} defaultInputValue="a" groupBy={() => ({ id: 'g', title })} />;
    const { rerender } = render(at('Loading'));
    await waitFor(() => expect(document.querySelector('[data-slot="search-result-card-title"]')).toBeTruthy());
    rerender(at(HITS[0]!.title));
    expect(document.querySelector('[data-slot="search-result-card-title"]')).toBeNull();
  });

  it('negative: a cut never splits an emoji', async () => {
    const texts = [`<mark>x</mark>${'y'.repeat(265)}😀${'z'.repeat(50)}`, `${'y'.repeat(69)}😀${'y'.repeat(29)}<mark>x</mark>${'z'.repeat(300)}`];
    render(<CEVSearch client={fakeClient(() => ({ hits: texts.map((marked, i) => ({ ...HITS[0]!, id: `e${i}`, snippet: { text: '', marked } })) }))} debounce={0} defaultInputValue="a" />);
    await waitFor(() => expect(options()).toHaveLength(2));
    for (const card of document.querySelectorAll('[data-slot="search-result-card-snippet"]')) expect(card.textContent).not.toMatch(/\p{Surrogate}/u);
  });
});
