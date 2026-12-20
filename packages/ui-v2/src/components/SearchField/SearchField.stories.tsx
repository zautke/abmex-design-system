import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SearchField } from './SearchField';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchField',
  component: SearchField,
  args: { isDisabled: false, unstyled: false, onSubmit: fn(), onClear: fn(), onChange: fn() },
  argTypes: { isInvalid: { control: 'boolean' }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SearchField {...args} className="max-w-80">
      <SearchField.Label>Search conversations</SearchField.Label>
      <div className="flex items-center gap-1">
        <SearchField.Input placeholder="Title or text" />
        <SearchField.Button>✕</SearchField.Button>
      </div>
      <SearchField.Description>Press Enter to search, Escape to clear.</SearchField.Description>
    </SearchField>
  ),
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
