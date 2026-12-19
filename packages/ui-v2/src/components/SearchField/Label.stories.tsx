import preview from '@abmex/storybook/preview';
import { SearchFieldLabel } from '../../contract/__tests__/parts/SearchField';
import { SearchField } from './SearchField';

// SearchField.Label renders only inside a SearchField; the controls drive the label.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchField/Label',
  component: SearchFieldLabel,
  args: { children: 'Search conversations' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <SearchField className="max-w-80">
      <SearchField.Label {...args} />
      <div className="flex items-center gap-1">
        <SearchField.Input placeholder="Title or text" />
        <SearchField.Button>✕</SearchField.Button>
      </div>
      <SearchField.Description>Press Enter to search, Escape to clear.</SearchField.Description>
    </SearchField>
  ),
});

export const Default = meta.story({});
