import preview from '@abmex/storybook/preview';
import { Separator } from './Separator';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Separator',
  component: Separator,
  args: { orientation: 'horizontal', unstyled: false },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, className: { control: false }, render: { control: false } },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: args.orientation === 'vertical' ? 'row' : 'column', gap: 'calc(var(--spacing) * 2)', blockSize: '4rem' }}>
      <span>Above</span>
      <Separator {...args} />
      <span>Below</span>
    </div>
  ),
});

export const Default = meta.story({});
export const Vertical = meta.story({ args: { orientation: 'vertical' } });
