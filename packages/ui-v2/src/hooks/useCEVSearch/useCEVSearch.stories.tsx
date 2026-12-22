import preview from '@abmex/storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { fakeClient } from '../../components/CEVSearch/fixtures';
import { Input } from '../../components/Input';
import { Text } from '../../components/Text';
import { useCEVSearch, type CEVSearchMode } from '.';

const client = fakeClient();

interface UseCEVSearchDemoProps {
  mode?: CEVSearchMode;
  /** Milliseconds the typed value must stay unchanged before it is sent. */
  debounce?: number;
  limit?: number;
  enabled?: boolean;
  onQueryChange?: (query: string) => void;
}

/** Calls useCEVSearch with a canned client and prints what it returns. */
function UseCEVSearchDemo({ mode = 'hybrid', ...options }: UseCEVSearchDemoProps) {
  const search = useCEVSearch({ client, mode, ...options });
  return (
    <div className="flex w-80 flex-col gap-2">
      <Input aria-label="Query" placeholder="Type to search" value={search.inputValue} onChange={(event) => search.setInputValue(event.target.value)} />
      <Text as="output" tone="muted" className="font-mono text-sm">
        state: {search.state} · query: “{search.query}” · hits: {search.data?.hits.length ?? 0}{search.isStale ? ' (stale)' : ''}
      </Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCEVSearch',
  component: UseCEVSearchDemo,
  args: { mode: 'hybrid', debounce: 200, limit: 20, enabled: true, onQueryChange: fn() },
  argTypes: { mode: { control: 'inline-radio', options: ['hybrid', 'fulltext', 'semantic'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useCEVSearch` holds the state of a search-as-you-type field over a client the caller injects: the input value, the debounced trimmed query, one request at a time (a superseded request is aborted), the previous hits while the next query loads, and retry. It is the logic inside `CEVSearch`; use it alone to build another layout.',
      },
    },
  },
});

/** Type to search: the value is debounced, sent once, and the answer is kept. */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Query' }), 'sodium citrate');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('state: done · query: “sodium citrate” · hits: 3'));
    await expect(args.onQueryChange).toHaveBeenLastCalledWith('sodium citrate');
  },
});
/** Disabled: no request is sent and the state stays idle, as while a dialog is closed. */
export const Disabled = meta.story({
  args: { enabled: false },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Query' }), 'sodium citrate');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('query: “sodium citrate”'));
    await expect(canvas.getByRole('status')).toHaveTextContent('state: idle');
    await expect(canvas.getByRole('status')).toHaveTextContent('hits: 0');
  },
});
