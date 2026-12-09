import preview from '@abmex/storybook/preview';
import { StreamingRate } from './StreamingRate';

const meta = preview.meta({
  title: 'ABMEX/AI/Status/StreamingRate',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
  component: StreamingRate,
  args: { value: 42.37, unit: 'tok/s', live: false },
  argTypes: {
    value: { control: { type: 'number', min: 0, step: 0.1 } },
    live: { control: 'boolean' },
  },
});

export const Default = meta.story({});

export const Live = meta.story({ args: { live: true } });

export const Words = meta.story({ args: { value: 8.5, unit: 'words/s' } });

export const Zero = meta.story({ args: { value: 0 } });
