import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MessageViewToggle, type MessageViewMode } from './MessageViewToggle';

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/MessageViewToggle',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui); rebuild on @abmex/ui-v2 in @abmex/ai pending' } },
  component: MessageViewToggle,
  args: { mode: 'text', onChange: fn() },
  argTypes: { mode: { control: 'inline-radio', options: ['text', 'json'] } },
});

export const Default = meta.story({});

export const Json = meta.story({ args: { mode: 'json' } });

export const Interactive = meta.story({
  render: function Render(args) {
    const [mode, setMode] = useState<MessageViewMode>(args.mode);
    return <MessageViewToggle {...args} mode={mode} onChange={next => { setMode(next); args.onChange(next); }} />;
  },
});
