import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SearchComboBoxList } from '../../contract/__tests__/parts/SearchComboBox';
import { ListBox } from '../ListBox/ListBox';
import { SearchField } from '../SearchField/SearchField';
import { corpus, type Hit } from './fixtures';
import { SearchComboBox } from './SearchComboBox';

// SearchComboBox.List renders only inside a SearchComboBox. Item render props carry
// isFocused, the highlight the arrow keys move while focus stays in the field.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchComboBox/List',
  component: SearchComboBoxList,
  args: { onAction: fn() },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false } },
  render: (args) => (
    <SearchComboBox className="h-80 max-w-96">
      <SearchComboBox.Field aria-label="Search conversations">
        <SearchField.Input placeholder="Use the arrow keys" />
      </SearchComboBox.Field>
      <SearchComboBox.List {...args} aria-label="Results" items={corpus} renderEmptyState={() => 'No matches'}>
        {(item: Hit) => (
          <ListBox.Item id={item.id} textValue={item.title}>
            {({ isFocused }) => (isFocused ? `▸ ${item.title}` : item.title)}
          </ListBox.Item>
        )}
      </SearchComboBox.List>
    </SearchComboBox>
  ),
});

export const Default = meta.story({});
/** Busy while the root is loading; the empty state shows when there are no items. */
export const Loading = meta.story({
  render: (args) => (
    <SearchComboBox className="max-w-96" loading defaultInputValue="docker">
      <SearchComboBox.Field aria-label="Search conversations">
        <SearchField.Input />
      </SearchComboBox.Field>
      <SearchComboBox.List {...args} aria-label="Results" items={[] as Hit[]} renderEmptyState={() => 'Searching…'}>
        {(item: Hit) => <ListBox.Item id={item.id}>{item.title}</ListBox.Item>}
      </SearchComboBox.List>
    </SearchComboBox>
  ),
});
