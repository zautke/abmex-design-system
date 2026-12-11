import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { SelectValue } from '../../contract/__tests__/parts/Select';
import { Select } from './Select';

const fruit = [
  { id: 'lemon', name: 'Lemon' },
  { id: 'lime', name: 'Lime' },
  { id: 'apple', name: 'Apple' },
];

// Select.Value renders only inside a Select; it shows the selected fruit (here Lime), or the placeholder.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Select/SelectValue',
  component: SelectValue,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Select placeholder="Pick a fruit" defaultSelectedKey="lime" className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
        <Select.Value {...args} />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Description>Seasonal only.</Select.Description>
      <Select.FieldError>Choose a fruit.</Select.FieldError>
      <Select.Popover>
        <Select.ListBox items={fruit}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
      </Select.Popover>
    </Select>
  ),
});

export const Selected = meta.story({});
