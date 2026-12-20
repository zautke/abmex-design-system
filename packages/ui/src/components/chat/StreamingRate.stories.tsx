import preview from '@abmex/storybook/preview';
import { StreamingRate } from './StreamingRate';

const meta = preview.meta({
  title: 'ABMEX/UI/Status/StreamingRate',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Status/StreamingRate in @abmex/ai' } },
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
