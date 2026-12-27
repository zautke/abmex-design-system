import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuLoadMoreItem } from '../../contract/__tests__/parts/Menu';
import { Menu } from './Menu';

// Menu.LoadMoreItem sits after the items of a Menu; isLoading shows its children.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Menu/MenuLoadMoreItem',
  component: MenuLoadMoreItem,
  args: { isLoading: true, children: 'Loading more…', onLoadMore: fn() },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Menu aria-label="Recent files" className="max-w-64 max-h-40 border border-border rounded-base">
      <Menu.Item id="report">Quarterly report.pdf</Menu.Item>
      <Menu.Item id="budget">Budget 2027.xlsx</Menu.Item>
      <Menu.LoadMoreItem {...args} />
    </Menu>
  ),
});

export const Loading = meta.story({});
export const Idle = meta.story({ args: { isLoading: false } });
