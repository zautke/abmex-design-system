import preview from '@abmex/storybook/preview';
import { ChatEmptyState } from './ChatEmptyState';

const meta = preview.meta({
  title: 'ABMEX/UI/Chat/ChatEmptyState',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Chat/ChatEmptyState in @abmex/ai' } },
  component: ChatEmptyState,
  args: {},
  argTypes: { children: { control: 'text' } },
  decorators: [Story => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '16rem', maxWidth: '40rem', border: '1px solid var(--border)', background: 'var(--bg)' }}>
      <Story />
    </div>
  )],
});

export const Default = meta.story({});

export const CustomText = meta.story({ args: { children: 'Ask a question about Example project.' } });

export const CustomContent = meta.story({
  args: {
    children: (
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'calc(var(--spacing) * 1)' }}>
        <strong>No messages yet</strong>
        <span>Attach notes.md or type a question to start.</span>
      </div>
    ),
  },
});
