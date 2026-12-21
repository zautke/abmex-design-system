import preview from '@abmex/storybook/preview';
import { ChatEmptyState } from './ChatEmptyState';

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/ChatEmptyState',
  component: ChatEmptyState,
  args: {},
  argTypes: { children: { control: 'text' }, className: { control: 'text' }, ref: { control: false } },
  decorators: [Story => (
    <div className="flex h-64 max-w-xl flex-col border border-border bg-bg">
      <Story />
    </div>
  )],
});

export const Default = meta.story({});

export const CustomText = meta.story({ args: { children: 'Ask a question about Example project.' } });

export const CustomContent = meta.story({
  args: {
    children: (
      <div className="flex flex-col gap-1 text-center">
        <strong>No messages yet</strong>
        <span>Attach notes.md or type a question to start.</span>
      </div>
    ),
  },
});
