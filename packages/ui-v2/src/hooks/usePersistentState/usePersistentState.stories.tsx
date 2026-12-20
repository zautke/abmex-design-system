import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text/Text';
import { usePersistentState } from './index';

const look = 'justify-self-start rounded-base border border-border bg-surface-2 px-4 py-2 text-fg outline-focus focus-visible:outline-2';

interface PersistentStateDemoProps {
  /** Storage key. Empty keeps the count in memory only. */
  storageKey: string;
  syncAcrossTabs: boolean;
}

/** Calls usePersistentState for a counter; with a key, the count survives a reload. */
function PersistentStateDemo({ storageKey, syncAcrossTabs }: PersistentStateDemoProps) {
  const [count, setCount] = usePersistentState({ initialValue: 0, key: storageKey || undefined, syncAcrossTabs });
  return (
    <div className="grid gap-2">
      <button type="button" className={look} onClick={() => setCount((current) => current + 1)}>Count: {count}</button>
      <Text tone="muted" size="sm">
        {storageKey ? `Stored in localStorage under "${storageKey}". Reload the page: the count stays.` : 'No key: the count lives in memory and resets on reload.'}
      </Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/usePersistentState',
  args: { storageKey: 'abmex-ui-v2-hooks-usePersistentState-demo', syncAcrossTabs: false },
  parameters: {
    docs: {
      description: {
        component: `**usePersistentState** is \`useState\` that can survive a reload. It returns \`[value, setValue]\`, with the same setter shape as React. Without a \`key\` the value lives in memory only. With a \`key\` it is written to \`localStorage\` (or to the \`storage\` you pass; \`storage: null\` turns persistence off) inside a small versioned envelope. Reads are checked: bad JSON, a newer \`version\`, a failing \`migrate\` or a failing \`validate\` fall back to \`initialValue\`, keep the stored data untouched until the user changes the value, and report a typed \`PersistentStateError\` through \`onError\`. \`syncAcrossTabs\` follows matching browser storage events.

An ABMEX hook, ported from \`@abmex/ui\` v1 with the same signature. React Aria has no equivalent (principle 6).

\`\`\`tsx
const [open, setOpen] = usePersistentState({ initialValue: true, key: 'nav-open' });
\`\`\``,
      },
    },
  },
  render: ({ storageKey, syncAcrossTabs }) => <PersistentStateDemo storageKey={storageKey} syncAcrossTabs={syncAcrossTabs} />,
});

export const Default = meta.story({});
