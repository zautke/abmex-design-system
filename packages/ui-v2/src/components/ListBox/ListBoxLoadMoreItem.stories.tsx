import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ListBoxLoadMoreItem } from '../../contract/__tests__/parts/ListBox';
import { ListBox } from './ListBox';

// ListBox.LoadMoreItem sits after the items of a ListBox; isLoading shows its children.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ListBox/ListBoxLoadMoreItem',
  component: ListBoxLoadMoreItem,
  args: { isLoading: true, children: 'Loading more…', onLoadMore: fn() },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ListBox aria-label="People" className="max-w-64 max-h-40 border border-border rounded-base">
      <ListBox.Item id="ada">Ada Lovelace</ListBox.Item>
      <ListBox.Item id="grace">Grace Hopper</ListBox.Item>
      <ListBox.LoadMoreItem {...args} />
    </ListBox>
  ),
});

export const Loading = meta.story({});
export const Idle = meta.story({ args: { isLoading: false } });
