import preview from '@abmex/storybook/preview';
import { SearchFieldButton } from '../../contract/__tests__/parts/SearchField';
import { SearchField } from './SearchField';

// SearchField.Button renders only inside a SearchField and shows once the field has text (here prefilled).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchField/Button',
  component: SearchFieldButton,
  args: { 'aria-label': 'Clear search', children: '✕', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <SearchField defaultValue="roadmap" className="max-w-80">
      <SearchField.Label>Search conversations</SearchField.Label>
      <div className="flex items-center gap-1">
        <SearchField.Input placeholder="Title or text" />
        <SearchField.Button {...args} />
      </div>
      <SearchField.Description>Press Enter to search, Escape to clear.</SearchField.Description>
    </SearchField>
  ),
});

export const Default = meta.story({});
