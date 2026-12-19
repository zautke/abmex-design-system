import preview from '@abmex/storybook/preview';
import { StreamingCursor } from './StreamingCursor';

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/StreamingCursor',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
  component: StreamingCursor,
  args: {},
  decorators: [Story => <div style={{ color: 'var(--fg)' }}><Story /></div>],
});

export const Default = meta.story({});

export const AfterText = meta.story({
  render: () => <p style={{ color: 'var(--fg)', margin: 0 }}>The notes describe a release plan with three<StreamingCursor /></p>,
});
