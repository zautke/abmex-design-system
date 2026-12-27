import preview from '@abmex/storybook/preview';
import { ProgressListItem } from '../../contract/__tests__/parts/ProgressList';
import { ProgressList } from './ProgressList';

// ProgressList.Item renders only inside a ProgressList; the controls drive the "Packed" step.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ProgressList/ProgressListItem',
  component: ProgressListItem,
  args: { id: 'Packed' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <ProgressList aria-label="Order status" selectedKey="Shipped">
      <ProgressList.Item id="Placed"><ProgressList.ItemContent>Placed</ProgressList.ItemContent></ProgressList.Item>
      <ProgressList.Item {...args}><ProgressList.ItemContent>Packed</ProgressList.ItemContent></ProgressList.Item>
      <ProgressList.Item id="Shipped"><ProgressList.ItemContent>Shipped</ProgressList.ItemContent></ProgressList.Item>
      <ProgressList.Item id="Delivered"><ProgressList.ItemContent>Delivered</ProgressList.ItemContent></ProgressList.Item>
    </ProgressList>
  ),
});

export const Default = meta.story({});
