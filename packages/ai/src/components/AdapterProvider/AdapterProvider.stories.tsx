import preview from '@abmex/storybook/preview';
import { AdapterProvider, useRuntimeAdaptersOptional, type RuntimeAdapters } from './AdapterProvider';

// Reports which runtime interfaces the nearest provider supplies.
function AdapterReport() {
  const adapters = useRuntimeAdaptersOptional();
  if (!adapters) return <p className="text-fg-muted">No provider: components fall back to their props.</p>;
  const names = Object.keys(adapters) as (keyof RuntimeAdapters)[];
  return (
    <ul className="m-0 ps-5 text-fg">
      {names.length ? names.map((name) => <li key={name}>{name}: supplied</li>) : <li>Provider present, no runtime interfaces supplied</li>}
    </ul>
  );
}

// In-memory fake: no browser API is touched.
const webContext: NonNullable<RuntimeAdapters['webContext']> = {
  getActivePageContent: async () => null,
  getActivePageHash: async () => null,
};

// The story id keeps the v1 title (ABMEX/AI/Hooks/MerlynUIProvider) so existing links keep working; the
// export is AdapterProvider because governance forbids naming a consumer in system source.
const meta = preview.meta({
  title: 'ABMEX/AI/Hooks/MerlynUIProvider',
  component: AdapterProvider,
  args: { value: { webContext }, children: null },
  argTypes: { children: { control: false } },
  render: (args) => (
    <AdapterProvider value={args.value}>
      <AdapterReport />
    </AdapterProvider>
  ),
});

export const Default = meta.story({});

export const EmptyValue = meta.story({ args: { value: {} } });

export const NoProvider = meta.story({ render: () => <AdapterReport /> });
