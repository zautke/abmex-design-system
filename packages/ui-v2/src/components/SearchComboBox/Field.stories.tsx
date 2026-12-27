import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SearchComboBoxField } from '../../contract/__tests__/parts/SearchComboBox';
import { ListBox } from '../ListBox/ListBox';
import { SearchField } from '../SearchField/SearchField';
import { corpus } from './fixtures';
import { SearchComboBox } from './SearchComboBox';

// SearchComboBox.Field renders only inside a SearchComboBox. Its children are SearchField parts.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchComboBox/Field',
  component: SearchComboBoxField,
  args: { onSubmit: fn(), isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchComboBox className="max-w-96">
      <SearchComboBox.Field {...args}>
        <SearchField.Label>Search conversations</SearchField.Label>
        <SearchField.Input placeholder="Title or text" />
      </SearchComboBox.Field>
      <SearchComboBox.List aria-label="Results" items={corpus.slice(0, 3)}>
        {(item) => <ListBox.Item id={item.id}>{item.title}</ListBox.Item>}
      </SearchComboBox.List>
    </SearchComboBox>
  ),
});

export const Default = meta.story({});
