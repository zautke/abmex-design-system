import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { ComboBoxValue } from '../../contract/__tests__/parts/ComboBox';
import { ComboBox } from './ComboBox';

const cities = ['Amsterdam', 'Berlin', 'Lisbon', 'London', 'Madrid', 'Paris', 'Rome'].map((name) => ({ id: name.toLowerCase(), name }));

// ComboBox.Value renders only inside a ComboBox; it shows the selected city (here Lisbon), or the placeholder.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ComboBox/ComboBoxValue',
  component: ComboBoxValue,
  args: { placeholder: 'No city chosen' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ComboBox defaultItems={cities} defaultSelectedKey="lisbon" className="max-w-64">
      <ComboBox.Label>City</ComboBox.Label>
      <div className="flex items-center gap-1">
        <ComboBox.Input />
        <ComboBox.Button aria-label="Show cities">▾</ComboBox.Button>
      </div>
      <ComboBox.Value {...args} />
      <ComboBox.Popover>
        <ComboBox.ListBox>{(item: { id: string; name: string }) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</ComboBox.ListBox>
      </ComboBox.Popover>
    </ComboBox>
  ),
});

export const Default = meta.story({});
