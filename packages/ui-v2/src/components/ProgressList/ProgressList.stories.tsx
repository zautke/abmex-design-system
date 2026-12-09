import preview from '@abmex/storybook/preview';
import { ProgressList } from './ProgressList';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ProgressList',
  component: ProgressList,
  args: { 'aria-label': 'Order status', selectedKey: 'Shipped', unstyled: false },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ProgressList {...args}>
      {['Placed', 'Packed', 'Shipped', 'Delivered'].map((s) => (
        <ProgressList.Item key={s} id={s}><ProgressList.ItemContent>{s}</ProgressList.ItemContent></ProgressList.Item>
      ))}
    </ProgressList>
  ),
});

export const Default = meta.story({});
