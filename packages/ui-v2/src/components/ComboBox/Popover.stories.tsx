import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { ComboBoxPopover } from '../../contract/__tests__/parts/ComboBox';
import { ComboBox } from './ComboBox';

const cities = ['Amsterdam', 'Berlin', 'Lisbon', 'London', 'Madrid', 'Paris', 'Rome'].map((name) => ({ id: name.toLowerCase(), name }));

// ComboBox.Popover renders only inside a ComboBox; type in the input (or press the button) to open it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ComboBox/Popover',
  component: ComboBoxPopover,
  args: { placement: 'bottom start', offset: 4, isNonModal: false },
  argTypes: { className: { control: false }, style: { control: false }, placement: { control: 'select', options: ['bottom start', 'bottom', 'bottom end', 'top start', 'top', 'top end'] } },
  render: (args) => (
    <ComboBox defaultItems={cities} className="max-w-64">
      <ComboBox.Label>City</ComboBox.Label>
      <div className="flex items-center gap-1">
        <ComboBox.Input />
        <ComboBox.Button aria-label="Show cities">▾</ComboBox.Button>
      </div>
      <ComboBox.Popover {...args}>
        <ComboBox.ListBox>{(item: { id: string; name: string }) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</ComboBox.ListBox>
      </ComboBox.Popover>
    </ComboBox>
  ),
});

export const Default = meta.story({});
