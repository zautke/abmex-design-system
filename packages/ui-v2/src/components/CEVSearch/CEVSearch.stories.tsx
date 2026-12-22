import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Button } from '../Button';
import { CEVSearch, type CEVSearchProps } from './CEVSearch';
import { fakeClient, formatScore, respond } from './fixtures';

const client = fakeClient();

// The stories start with an empty field, so the server render equals the hydrated page (CF-25);
// the query is typed in the play step, as a user would.
const type = (text: string) => async ({ canvas, userEvent }: { canvas: { getByRole: (role: string) => HTMLElement }; userEvent: { type: (element: HTMLElement, text: string) => Promise<void> } }) => {
  await userEvent.type(canvas.getByRole('searchbox'), text);
};
const play = type('sodium citrate');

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
    className: { control: false },
    ref: { control: false },
  },
  decorators: [(Story) => <div className="flex h-96 w-80 flex-col"><Story /></div>],
});

/** Inline, as in a sidebar: the hits render in the flow under the field and scroll in place. The client is injected; this one answers with canned hits. */
export const Default = meta.story({ play });

/** Verbose cards: boxed, with the snippet unclamped. */
export const Verbose = meta.story({ args: { density: 'verbose' }, play });

/** Recent queries show while the field is empty; picking one fills the field. */
export const Recent = meta.story({ args: { recent: ['roux', 'sodium citrate', 'emulsifying salts'] } });

/** The backend could not run the requested mode and served keywords instead: the warning sits above the hits. */
export const Degraded = meta.story({
  args: { client: fakeClient(() => ({ mode: 'fulltext', degraded: { reason: 'no_active_space', warning: 'No embedding space is active — showing keyword results.' } })) },
  play,
});

/** A failed request: the message and Retry sit beside the list, never inside an option. */
export const Failed = meta.story({ args: { client: fakeClient(() => new Error('HTTP 503')) }, play });

/** A merged client answers when any source does: the one that failed is named beside the others' hits. */
export const SourceFailed = meta.story({ args: { client: fakeClient(() => ({ sources: { export: { error: 'HTTP 500' }, chat: {} } })) }, play });

/** A query with no matches. */
export const Empty = meta.story({ args: { client: fakeClient(() => ({ hits: [] })) }, play: type('zzz') });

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
  play,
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
  play,
});

/** Without a client the caller drives it: `data`, `state`, `error` and `onRetry`. */
export const CallerDriven = meta.story({ args: { client: undefined, defaultInputValue: 'sodium citrate', data: respond({ query: 'sodium citrate', mode: 'hybrid' }), state: 'done' } });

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
export const ModalPresentation = meta.story({ args: { presentation: 'modal' }, render: (args) => <ModalDemo {...(args as CEVSearchProps)} /> });
