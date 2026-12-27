import preview from '@abmex/storybook/preview';
import { SearchFieldDescription } from '../../contract/__tests__/parts/SearchField';
import { SearchField } from './SearchField';

// SearchField.Description renders only inside a SearchField, which describes the input by it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchField/Description',
  component: SearchFieldDescription,
  args: { children: 'Press Enter to search, Escape to clear.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <SearchField className="max-w-80">
      <SearchField.Label>Search conversations</SearchField.Label>
      <div className="flex items-center gap-1">
        <SearchField.Input placeholder="Title or text" />
        <SearchField.Button>✕</SearchField.Button>
      </div>
      <SearchField.Description {...args} />
    </SearchField>
  ),
});

export const Default = meta.story({});
