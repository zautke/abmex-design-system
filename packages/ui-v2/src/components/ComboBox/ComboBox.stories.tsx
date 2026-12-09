import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ListBox } from '../ListBox/ListBox';
import { ComboBox } from './ComboBox';

const cities = ['Amsterdam', 'Berlin', 'Lisbon', 'London', 'Madrid', 'Paris', 'Rome'].map((name) => ({ id: name.toLowerCase(), name }));

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ComboBox',
  component: ComboBox,
  args: { menuTrigger: 'input', allowsCustomValue: false, isDisabled: false, unstyled: false, onSelectionChange: fn(), onInputChange: fn() },
  argTypes: {
    menuTrigger: { control: 'inline-radio', options: ['input', 'focus', 'manual'] },
    isInvalid: { control: 'boolean' },
    selectedKey: { control: false },
    inputValue: { control: false },
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <ComboBox {...args} defaultItems={cities} className="max-w-64">
      <ComboBox.Label>City</ComboBox.Label>
      <div className="flex items-center gap-1">
        <ComboBox.Input />
        <ComboBox.Button aria-label="Show cities">▾</ComboBox.Button>
      </div>
      <ComboBox.Popover>
        <ComboBox.ListBox>{(item: { id: string; name: string }) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</ComboBox.ListBox>
      </ComboBox.Popover>
    </ComboBox>
  ),
});

export const Default = meta.story({});
export const OpenOnFocus = meta.story({ args: { menuTrigger: 'focus' } });
