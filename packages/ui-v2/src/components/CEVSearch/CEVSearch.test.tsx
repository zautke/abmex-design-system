// @vitest-environment jsdom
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
    expect(onAction).toHaveBeenCalledWith(HITS[1]);
    await user.click(options()[2]!);
    expect(onAction).toHaveBeenLastCalledWith(HITS[2]);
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
    expect(alert.textContent).toBe('Search failedexport: HTTP 500');
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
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
});
