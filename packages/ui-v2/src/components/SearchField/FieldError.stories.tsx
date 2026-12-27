import preview from '@abmex/storybook/preview';
import { SearchFieldFieldError } from '../../contract/__tests__/parts/SearchField';
import { SearchField } from './SearchField';

// SearchField.FieldError renders only inside a SearchField, and only while it is invalid (here forced invalid).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchField/FieldError',
  component: SearchFieldFieldError,
  args: { children: 'Enter at least two characters.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <SearchField isInvalid className="max-w-80">
      <SearchField.Label>Search conversations</SearchField.Label>
      <div className="flex items-center gap-1">
        <SearchField.Input placeholder="Title or text" />
        <SearchField.Button>✕</SearchField.Button>
      </div>
      <SearchField.Description>Press Enter to search, Escape to clear.</SearchField.Description>
      <SearchField.FieldError {...args} />
    </SearchField>
  ),
});

export const Default = meta.story({});
