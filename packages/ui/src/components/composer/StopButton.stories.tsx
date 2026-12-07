import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { StopButton } from './StopButton';

const meta = preview.meta({
  title: 'ABMEX/Components/StopButton',
  component: StopButton,
  args: { onStop: fn(), disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
});

export const Default = meta.story({});

export const Disabled = meta.story({ args: { disabled: true } });
