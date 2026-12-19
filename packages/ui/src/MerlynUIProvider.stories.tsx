import preview from '@abmex/storybook/preview';
import { MerlynUIProvider, useMerlynAdaptersOptional } from './provider';
import type { MerlynUIAdapters } from './provider';

// Reports which runtime interfaces the nearest provider supplies.
function AdapterReport() {
  const adapters = useMerlynAdaptersOptional();
  if (!adapters) return <p style={{ color: 'var(--fg-muted)' }}>No provider: components fall back to their props.</p>;
  const names = Object.keys(adapters) as (keyof MerlynUIAdapters)[];
  return (
    <ul style={{ color: 'var(--fg)', margin: 0, paddingInlineStart: 'calc(var(--spacing) * 5)' }}>
      {names.length ? names.map(name => <li key={name}>{name}: supplied</li>) : <li>Provider present, no runtime interfaces supplied</li>}
    </ul>
  );
}

// In-memory fake: no browser API is touched.
const webContext: NonNullable<MerlynUIAdapters['webContext']> = {
  getActivePageContent: async () => null,
  getActivePageHash: async () => null,
};

const meta = preview.meta({
  title: 'ABMEX/AI/Hooks/MerlynUIProvider',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
  component: MerlynUIProvider,
  args: { value: { webContext }, children: null },
  argTypes: { children: { control: false } },
  render: args => <MerlynUIProvider value={args.value}><AdapterReport /></MerlynUIProvider>,
});

export const Default = meta.story({});

export const EmptyValue = meta.story({ args: { value: {} } });

export const NoProvider = meta.story({ render: () => <AdapterReport /> });
