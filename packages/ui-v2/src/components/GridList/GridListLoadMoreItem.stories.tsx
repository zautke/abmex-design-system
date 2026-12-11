import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { GridListLoadMoreItem } from '../../contract/__tests__/parts/GridList';
import { GridList } from './GridList';

// GridList.LoadMoreItem sits after the items of a GridList; isLoading shows its children.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/GridList/GridListLoadMoreItem',
  component: GridListLoadMoreItem,
  args: { isLoading: true, children: 'Loading more…', onLoadMore: fn() },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <GridList aria-label="Files" className="max-w-80 max-h-40 border border-border rounded-base">
      <GridList.Item id="report">Quarterly report.pdf</GridList.Item>
      <GridList.Item id="budget">Budget 2027.xlsx</GridList.Item>
      <GridList.LoadMoreItem {...args} />
    </GridList>
  ),
});

export const Loading = meta.story({});
export const Idle = meta.story({ args: { isLoading: false } });
