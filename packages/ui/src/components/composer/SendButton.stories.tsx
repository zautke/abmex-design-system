import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SendButton } from './SendButton';

const meta = preview.meta({
  title: 'ABMEX/AI/Composer/SendButton',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
  component: SendButton,
  args: { onSend: fn(), disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
});

export const Default = meta.story({});

export const Disabled = meta.story({ args: { disabled: true } });
