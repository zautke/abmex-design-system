import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SecretsList, type SecretsListProps } from './SecretsList';

// In-memory store: names live in story state, values are discarded. `delayMs`
// simulates a slow write so the drafts stay on screen until it resolves.
function InMemory({ delayMs = 0, ...args }: SecretsListProps & { delayMs?: number }) {
  const [names, setNames] = useState<ReadonlyArray<string>>(args.names);
  useEffect(() => setNames(args.names), [args.names]);
  return (
    <div style={{ width: '28rem', color: 'var(--fg)' }}>
      <SecretsList
        {...args}
        names={names}
        onAdd={async (name, value) => {
          await args.onAdd(name, value);
          if (delayMs) await new Promise(resolve => setTimeout(resolve, delayMs));
          setNames(current => (current.includes(name) ? current : [...current, name]));
        }}
        onRemove={async name => {
          await args.onRemove(name);
          setNames(current => current.filter(n => n !== name));
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/SecretsList',
  component: SecretsList,
  args: {
    names: ['EXAMPLE_API_KEY', 'SERVER_A_TOKEN', 'DATABASE_PASSWORD'],
    onAdd: fn(),
    onRemove: fn(),
  },
  render: args => <InMemory {...args} />,
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { names: [] } });

export const ManyItems = meta.story({
  args: { names: Array.from({ length: 10 }, (_, i) => `EXAMPLE_SECRET_${String(i + 1).padStart(2, '0')}`) },
});

/** The add resolves after 1.5 s; the typed name and value stay until then. */
export const SlowSave = meta.story({
  render: args => <InMemory {...args} delayMs={1500} />,
});
