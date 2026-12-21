import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { StopButton } from './StopButton';

const meta = preview.meta({
  title: 'ABMEX/UI/Composer/StopButton',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Composer/StopButton in @abmex/ai' } },
  component: StopButton,
  args: { onStop: fn(), disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
});

export const Default = meta.story({});

export const Disabled = meta.story({ args: { disabled: true } });
