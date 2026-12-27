import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { expect, fn, screen, waitFor } from 'storybook/test';
import { Button } from '../Button';
import { CEVSearch, type CEVSearchProps } from './CEVSearch';
import { archiveClient, fakeClient, formatScore, respond } from './fixtures';

const client = fakeClient();

// The stories start with an empty field, so the server render equals the hydrated page (CF-25);
// the query is typed in the play step, as a user would.

const meta = preview.meta({
  title: 'ABMEX/UI-v2/CEVSearch',
  component: CEVSearch,
  args: {
    client,
    presentation: 'inline',
    density: 'compact',
    defaultInputValue: '',
    debounce: 200,
    limit: 20,
    enabled: true,
    unstyled: false,
    formatScore,
    onAction: fn(),
    onSubmit: fn(),
    onModeChange: fn(),
    onQueryChange: fn(),
  },
  argTypes: {
    presentation: { control: 'inline-radio', options: ['inline', 'modal'] },
    density: { control: 'inline-radio', options: ['compact', 'verbose'] },
    client: { control: false },
    data: { control: false },
    error: { control: false },
    modes: { control: false },
    filters: { control: false },
    renderHit: { control: false },
    formatScore: { control: false },
    labels: { control: false },
    slotProps: { control: false },
    toolbar: { control: false },
    activeFilters: { control: false },
    groupBy: { control: false },
    getHref: { control: false },
    className: { control: false },
    ref: { control: false },
  },
  decorators: [(Story) => <div className="flex h-96 w-80 flex-col"><Story /></div>],
});

/** Inline, as in a sidebar: the hits render in the flow under the field and scroll in place. The client is injected; this one answers with canned hits. */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('searchbox');
    await userEvent.type(field, 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
    // The arrows move the highlight while focus stays in the field; Enter picks the highlighted hit.
    await userEvent.keyboard('{ArrowDown}');
    const first = canvas.getAllByRole('option')[0]!;
    await waitFor(() => expect(field).toHaveAttribute('aria-activedescendant', first.id));
    await expect(first.querySelector('[data-highlighted]')).not.toBeNull();
    await expect(field).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ id: 'm1' }), { position: 1, query: 'sodium citrate', mode: 'hybrid' });
  },
});

/** Verbose cards: boxed, with the snippet unclamped. */
export const Verbose = meta.story({
  args: { density: 'verbose' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
  },
});

/** Recent queries show while the field is empty; picking one fills the field. */
export const Recent = meta.story({
  args: { recent: ['roux', 'sodium citrate', 'emulsifying salts'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Recent' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'sodium citrate' })).toBeVisible();
  },
});

/** The backend could not run the requested mode and served keywords instead: the warning sits above the hits. */
export const Degraded = meta.story({
  args: { client: fakeClient(() => ({ mode: 'fulltext', degraded: { reason: 'no_active_space', warning: 'No embedding space is active — showing keyword results.' } })) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
    await expect(canvas.getByText('No embedding space is active — showing keyword results.')).toBeVisible();
  },
});

/** A failed request: the message and Retry sit beside the list, never inside an option. */
export const Failed = meta.story({
  args: { client: fakeClient(() => new Error('HTTP 503')) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('HTTP 503'));
    await expect(canvas.getByRole('button', { name: 'Retry' })).toBeVisible();
    await expect(canvas.queryAllByRole('option')).toHaveLength(0);
  },
});

/** A merged client answers when any source does: the one that failed is named beside the others' hits. */
export const SourceFailed = meta.story({
  args: { client: fakeClient(() => ({ sources: { export: { error: 'HTTP 500' }, chat: {} } })) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
    await expect(canvas.getByRole('alert')).toHaveTextContent('export: HTTP 500');
  },
});

/** A query with no matches. */
export const Empty = meta.story({
  args: { client: fakeClient(() => ({ hits: [] })) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'zzz');
    await waitFor(() => expect(canvas.getByText('No matches for “zzz”.')).toBeVisible());
  },
});

/** An application mode with no backend counterpart (`graph`) is one more entry that maps to a `clientMode`. */
export const ApplicationModes = meta.story({
  args: {
    modes: [
      { id: 'hybrid', label: 'Hybrid', hint: 'Keyword + meaning (RRF)', clientMode: 'hybrid' },
      { id: 'fulltext', label: 'Full-text', hint: 'Exact keywords', clientMode: 'fulltext' },
      { id: 'semantic', label: 'Semantic', hint: 'Meaning / vector', clientMode: 'semantic' },
      { id: 'graph', label: 'Graph', hint: 'Semantic similarity graph', clientMode: 'hybrid' },
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
    await userEvent.click(canvas.getByRole('radio', { name: 'Graph' }));
    await expect(args.onModeChange).toHaveBeenCalledWith('graph');
  },
});

/** `renderHit` replaces the default card; it gets the density and whether the hit is highlighted. */
export const CustomHit = meta.story({
  args: {
    renderHit: (hit, { highlighted }) => (
      <div className={`px-2 py-1 text-sm ${highlighted ? 'bg-surface-2' : ''}`}>
        <strong>{hit.title}</strong> <span className="text-fg-muted">· {hit.scoreKind}</span>
      </div>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
    await expect(canvas.getAllByRole('option')[0]).toHaveTextContent('· rrf');
  },
});

/** Without a client the caller drives it: `data`, `state`, `error` and `onRetry`. */
export const CallerDriven = meta.story({
  args: { client: undefined, defaultInputValue: 'sodium citrate', data: respond({ query: 'sodium citrate', mode: 'hybrid' }), state: 'done' },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
  },
});

function ModalDemo(props: CEVSearchProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Search (⌘K in an app)</Button>
      <CEVSearch {...props} presentation="modal" isOpen={open} onOpenChange={setOpen} />
    </>
  );
}

/** The modal presentation: the same body in a Modal with a Dialog. The application owns the shortcut and the open state. */
export const ModalPresentation = meta.story({
  args: { presentation: 'modal' },
  render: (args) => <ModalDemo {...(args as CEVSearchProps)} />,
  // The dialog is portalled out of the canvas, so it is read from `screen`. Opens, closes, opens again.
  play: async ({ canvas, userEvent }) => {
    const open = canvas.getByRole('button', { name: /^Search/ });
    await userEvent.click(open);
    const field = await screen.findByRole('searchbox');
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.type(field, 'sodium citrate');
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3));
    await userEvent.click(screen.getByRole('button', { name: 'Close search' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(open);
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3));
  },
});

/** `maxLimit` above `limit`: Show more follows the list and asks again for more hits; the rows stay while it loads. */
export const ShowMore = meta.story({
  args: { client: archiveClient(), limit: 5, maxLimit: 15 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(5));
    await userEvent.click(canvas.getByRole('button', { name: 'Show more' }));
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(10));
  },
});

/** `groupBy`: one heading per conversation, in the order of its best hit; a card does not repeat the heading. */
export const Grouped = meta.story({
  args: { client: archiveClient(), limit: 8, groupBy: (hit) => ({ id: hit.title, title: hit.title }) },
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(8));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ id: 'a0' }), { position: 1, query: 'sodium citrate', mode: 'hybrid' });
  },
});

/** `getHref` makes a hit a link, so it opens like any link; a hit without one stays a plain option. */
export const Links = meta.story({
  args: { getHref: (hit) => (hit.id === 'm1' ? `#message-${hit.id}` : undefined) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
    const [linked, plain] = canvas.getAllByRole('option');
    await expect(linked).toHaveAttribute('href', '#message-m1');
    await expect(plain).not.toHaveAttribute('href');
  },
});

/** No matches: the other modes are one press away, beside the list. The component never switches by itself. */
export const EmptyWithActions = meta.story({
  args: { client: fakeClient((request) => (request.mode === 'semantic' ? {} : { hits: [] })) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'that sauce trick');
    await userEvent.click(await canvas.findByRole('button', { name: 'Search in Semantic' }));
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(3));
    await expect(canvas.getByRole('searchbox')).toHaveFocus();
  },
});

const ROLES = [{ id: 'user', label: 'Me' }, { id: 'assistant', label: 'Assistant' }];

function FiltersDemo(props: CEVSearchProps) {
  const [role, setRole] = useState<string>();
  return (
    <CEVSearch
      {...props}
      filters={role ? { role } : {}}
      toolbar={ROLES.map((entry) => <Button key={entry.id} size="sm" variant="ghost" onPress={() => setRole(entry.id)}>{entry.label}</Button>)}
      activeFilters={ROLES.filter((entry) => entry.id === role)}
      onRemoveFilter={() => setRole(undefined)}
      {...(role ? { onClearFilters: () => setRole(undefined) } : {})}
    />
  );
}

/** The application's filter controls in `toolbar`, and the filters in effect as removable tags. */
export const Filters = meta.story({
  args: { client: archiveClient(), limit: 30, groupBy: (hit) => ({ id: hit.title, title: hit.title }) },
  render: (args) => <FiltersDemo {...(args as CEVSearchProps)} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'sodium citrate');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(30));
    await userEvent.click(canvas.getByRole('button', { name: 'Assistant' }));
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(24));
    await userEvent.click(canvas.getByRole('button', { name: /^Remove filter Assistant/ }));
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(30));
  },
});
