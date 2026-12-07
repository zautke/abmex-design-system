import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ScrollResumeButton } from './ScrollResumeButton';

const meta = preview.meta({
  title: 'ABMEX/Components/ScrollResumeButton',
  component: ScrollResumeButton,
  args: { onPress: fn() },
  argTypes: { label: { control: 'text' } },
  // The button is absolutely positioned against its nearest positioned ancestor.
  decorators: [Story => (
    <div style={{ position: 'relative', height: '12rem', maxWidth: '40rem', border: '1px solid var(--border)', background: 'var(--bg)' }}>
      <Story />
    </div>
  )],
});

export const Default = meta.story({});

export const CustomLabel = meta.story({ args: { label: '↓ 3 new messages' } });
