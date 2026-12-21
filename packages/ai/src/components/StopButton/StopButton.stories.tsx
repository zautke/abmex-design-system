import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { StopButton } from './StopButton';

const meta = preview.meta({
  title: 'ABMEX/AI/Composer/StopButton',
  component: StopButton,
  args: { onStop: fn(), disabled: false },
  argTypes: { disabled: { control: 'boolean' }, className: { control: false }, ref: { control: false } },
});

export const Default = meta.story({});

export const Disabled = meta.story({ args: { disabled: true } });
