import preview from '@abmex/storybook/preview';
import { StreamingCursor } from './StreamingCursor';

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/StreamingCursor',
  component: StreamingCursor,
  args: {},
  argTypes: { className: { control: 'text' }, ref: { control: false } },
  decorators: [Story => <div className="text-fg"><Story /></div>],
});

export const Default = meta.story({});

export const AfterText = meta.story({
  render: (args) => <p className="m-0 text-fg">The notes describe a release plan with three<StreamingCursor {...args} /></p>,
});
