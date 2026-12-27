import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { SelectTrigger } from '../../contract/__tests__/parts/Select';
import { Select } from './Select';

const fruit = [
  { id: 'lemon', name: 'Lemon' },
  { id: 'lime', name: 'Lime' },
  { id: 'apple', name: 'Apple' },
];

// Select.Trigger renders only inside a Select and holds Select.Value and Select.Indicator; pressing it opens the list.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Select/Button',
  component: SelectTrigger,
  args: { variant: 'outline', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost'] }, children: { control: false } },
  render: (args) => (
    <Select placeholder="Pick a fruit" className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger {...args}>
        <Select.Value />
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

export const Default = meta.story({});
