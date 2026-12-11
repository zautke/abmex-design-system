import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { ComboBoxListBox } from '../../contract/__tests__/parts/ComboBox';
import { ComboBox } from './ComboBox';

const cities = ['Amsterdam', 'Berlin', 'Lisbon', 'London', 'Madrid', 'Paris', 'Rome'].map((name) => ({ id: name.toLowerCase(), name }));
type City = (typeof cities)[number];

// ComboBox.ListBox renders only inside the ComboBox Popover; type in the input (or press the button) to show it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ComboBox/ListBox',
  component: ComboBoxListBox,
  args: { selectionMode: 'single' },
  argTypes: { className: { control: false }, style: { control: false }, selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] }, items: { control: false }, children: { control: false } },
  render: (args) => (
    <ComboBox defaultItems={cities} className="max-w-64">
      <ComboBox.Label>City</ComboBox.Label>
      <div className="flex items-center gap-1">
        <ComboBox.Input />
        <ComboBox.Button aria-label="Show cities">▾</ComboBox.Button>
      </div>
      <ComboBox.Popover>
        <ComboBox.ListBox {...args}>{(item) => <ListBox.Item id={(item as City).id}>{(item as City).name}</ListBox.Item>}</ComboBox.ListBox>
      </ComboBox.Popover>
    </ComboBox>
  ),
});

export const Default = meta.story({});
