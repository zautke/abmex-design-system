import preview from '@abmex/storybook/preview';
import { ProgressListItemContent } from '../../contract/__tests__/parts/ProgressList';
import { ProgressList } from './ProgressList';

// ProgressList.ItemContent renders only inside a ProgressList.Item; the controls drive the "Shipped" step.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ProgressList/ProgressListItemContent',
  component: ProgressListItemContent,
  args: { children: 'Shipped' },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <ProgressList aria-label="Order status" selectedKey="Shipped">
      <ProgressList.Item id="Placed"><ProgressList.ItemContent>Placed</ProgressList.ItemContent></ProgressList.Item>
      <ProgressList.Item id="Shipped"><ProgressList.ItemContent {...args} /></ProgressList.Item>
      <ProgressList.Item id="Delivered"><ProgressList.ItemContent>Delivered</ProgressList.ItemContent></ProgressList.Item>
    </ProgressList>
  ),
});

export const Default = meta.story({});
