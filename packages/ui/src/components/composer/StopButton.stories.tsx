import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { StopButton } from './StopButton';

const meta = preview.meta({
  title: 'ABMEX/AI/Composer/StopButton',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
  component: StopButton,
  args: { onStop: fn(), disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
});

export const Default = meta.story({});

export const Disabled = meta.story({ args: { disabled: true } });
