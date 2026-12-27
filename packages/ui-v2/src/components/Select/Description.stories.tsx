import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { SelectDescription } from '../../contract/__tests__/parts/Select';
import { Select } from './Select';

const fruit = [
  { id: 'lemon', name: 'Lemon' },
  { id: 'lime', name: 'Lime' },
  { id: 'apple', name: 'Apple' },
];

// Select.Description renders only inside a Select, which describes the trigger by it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Select/Description',
  component: SelectDescription,
  args: { children: 'Seasonal only.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Select placeholder="Pick a fruit" className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Description {...args} />
      <Select.FieldError>Choose a fruit.</Select.FieldError>
      <Select.Popover>
        <Select.ListBox items={fruit}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
      </Select.Popover>
    </Select>
  ),
});

export const Default = meta.story({});
