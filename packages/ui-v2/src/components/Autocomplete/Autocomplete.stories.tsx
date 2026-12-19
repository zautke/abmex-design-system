import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Autocomplete as AutocompleteDocs } from '../../contract/__tests__/parts/Reexports';
import { ListBox } from '../ListBox/ListBox';
import { Menu } from '../Menu/Menu';
import { SearchField } from '../SearchField/SearchField';
import { TextField } from '../TextField/TextField';
import { Autocomplete, useFilter } from './index';

// Autocomplete renders no element: each story shows it joining an ABMEX field to an ABMEX
// collection. The Code panel shows the story's source, so the filter from useFilter is visible.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Autocomplete',
  component: AutocompleteDocs,
  args: { children: undefined, disableAutoFocusFirst: false, disableVirtualFocus: false, onInputChange: fn() },
  argTypes: {
    defaultInputValue: { control: 'text' },
    inputValue: { control: false },
    filter: { control: false },
    children: { control: false },
  },
  parameters: { docs: { source: { type: 'code' } } },
});

/** A command palette: typing in the SearchField filters the Menu; Enter runs the focused command. */
export const Default = meta.story({
  render: (args) => {
    const { contains } = useFilter({ sensitivity: 'base' });
    return (
      <Autocomplete {...args} filter={contains}>
        <div className="flex max-w-64 flex-col gap-2">
          <SearchField aria-label="Search commands">
            <SearchField.Input placeholder="Search commands" />
          </SearchField>
          <Menu aria-label="Commands" onAction={fn()}>
            <Menu.Item id="new">New file</Menu.Item>
            <Menu.Item id="open">Open file</Menu.Item>
            <Menu.Item id="save">Save</Menu.Item>
            <Menu.Item id="save-as">Save as</Menu.Item>
            <Menu.Item id="close">Close window</Menu.Item>
          </Menu>
        </div>
      </Autocomplete>
    );
  },
});

/** A TextField filtering a selectable ListBox. */
export const WithListBox = meta.story({
  render: (args) => {
    const { startsWith } = useFilter({ sensitivity: 'base' });
    return (
      <Autocomplete {...args} filter={startsWith}>
        <div className="flex max-w-64 flex-col gap-2">
          <TextField aria-label="Filter countries">
            <TextField.Input placeholder="Filter countries" />
          </TextField>
          <ListBox aria-label="Countries" selectionMode="single" className="border border-border rounded-base">
            <ListBox.Item id="at">Austria</ListBox.Item>
            <ListBox.Item id="au">Australia</ListBox.Item>
            <ListBox.Item id="be">Belgium</ListBox.Item>
            <ListBox.Item id="br">Brazil</ListBox.Item>
            <ListBox.Item id="ca">Canada</ListBox.Item>
          </ListBox>
        </div>
      </Autocomplete>
    );
  },
});
