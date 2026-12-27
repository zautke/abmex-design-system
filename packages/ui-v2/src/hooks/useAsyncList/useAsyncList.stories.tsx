import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { Button } from '../../components/Button/Button';
import { ListBox } from '../../components/ListBox/ListBox';
import { Text } from '../../components/Text/Text';
import { useAsyncList } from './index';

const planets = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Ceres', 'Pluto', 'Haumea', 'Makemake', 'Eris'];

/** Stands in for a network request: resolves one page after `delay` milliseconds, or rejects when aborted. */
function fetchPage(cursor: string | undefined, pageSize: number, delay: number, signal: AbortSignal) {
  const start = Number(cursor ?? 0);
  return new Promise<{ items: string[]; cursor?: string }>((resolve, reject) => {
    const timer = setTimeout(() => resolve({ items: planets.slice(start, start + pageSize), cursor: start + pageSize < planets.length ? String(start + pageSize) : undefined }), delay);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); });
  });
}

function Planets({ pageSize, delay }: { pageSize: number; delay: number }) {
  const list = useAsyncList<string>({ load: ({ cursor, signal }) => fetchPage(cursor, pageSize, delay, signal) });
  return (
    <>
      <ListBox aria-label="Planets" items={list.items.map((name) => ({ id: name, name }))} className="rounded-base border border-border">
        {(planet) => <ListBox.Item id={planet.id}>{planet.name}</ListBox.Item>}
      </ListBox>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" isDisabled={list.items.length >= planets.length || list.isLoading} onPress={() => list.loadMore()}>Load more</Button>
        <Button size="sm" variant="ghost" isDisabled={list.isLoading} onPress={() => list.reload()}>Reload</Button>
        <Text tone="muted" size="sm" role="status">{list.loadingState}, {list.items.length} loaded</Text>
      </div>
    </>
  );
}

/** Calls useAsyncList in a child mounted on demand, so the first load is visible and starts on press. */
function AsyncListDemo({ pageSize, delay }: { pageSize: number; delay: number }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="grid max-w-80 gap-2">
      {shown ? <Planets pageSize={pageSize} delay={delay} /> : <Button onPress={() => setShown(true)}>Load planets</Button>}
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useAsyncList',
  args: { pageSize: 4, delay: 600 },
  argTypes: { pageSize: { control: { type: 'range', min: 1, max: 13 } }, delay: { control: { type: 'range', min: 0, max: 3000, step: 100 } } },
  parameters: {
    docs: {
      description: {
        component: `**useAsyncList** loads a list through your \`load\` function on mount, then pages with \`loadMore\` (pass the \`cursor\` you returned), and supports \`reload\`, sorting (\`sort\`) and filter text. It aborts a superseded request through \`signal\` and exposes \`loadingState\` and \`isLoading\`. Pair it with a collection's \`onLoadMore\` or a load-more item for infinite scrolling.

From React Stately through React Aria Components (\`react-aria-components/useAsyncList\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [useAsyncList](https://react-aria.adobe.com/useAsyncList). The story fakes the network with a timer (\`delay\`, in milliseconds).

\`\`\`tsx
const list = useAsyncList({ async load({ cursor, signal }) { const page = await fetchPage(cursor, signal); return { items: page.items, cursor: page.next }; } });
\`\`\``,
      },
    },
  },
  render: ({ pageSize, delay }) => <AsyncListDemo pageSize={pageSize} delay={delay} />,
});

export const Default = meta.story({});
