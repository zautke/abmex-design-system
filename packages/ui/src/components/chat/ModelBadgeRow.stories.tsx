import preview from '@abmex/storybook/preview';
import { ModelBadgeRow } from './ModelBadgeRow';

const listStyle = { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' as const, gap: 'calc(var(--spacing) * 2)', maxWidth: '40rem' };

const meta = preview.meta({
  title: 'ABMEX/UI/Chat/ModelBadgeRow',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Chat/ModelBadgeRow in @abmex/ai' } },
  component: ModelBadgeRow,
  args: { label: 'model-a' },
  decorators: [Story => <ul style={listStyle}><Story /></ul>],
});

export const Default = meta.story({});

export const LongLabel = meta.story({ args: { label: 'model-a · large context · reasoning high' } });

export const ModelSwitch = meta.story({
  render: () => (
    <>
      <ModelBadgeRow label="model-a" />
      <ModelBadgeRow label="model-b" />
    </>
  ),
});
