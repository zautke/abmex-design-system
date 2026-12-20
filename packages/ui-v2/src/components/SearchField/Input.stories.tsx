import preview from '@abmex/storybook/preview';
import { SearchFieldInput } from '../../contract/__tests__/parts/SearchField';
import { SearchField } from './SearchField';

// SearchField.Input renders only inside a SearchField; Enter submits, Escape clears.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchField/Input',
  component: SearchFieldInput,
  args: { placeholder: 'Title or text' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <SearchField className="max-w-80">
      <SearchField.Label>Search conversations</SearchField.Label>
      <div className="flex items-center gap-1">
        <SearchField.Input {...args} />
        <SearchField.Button>✕</SearchField.Button>
      </div>
      <SearchField.Description>Press Enter to search, Escape to clear.</SearchField.Description>
    </SearchField>
  ),
});

export const Default = meta.story({});
