import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { SelectFieldError } from '../../contract/__tests__/parts/Select';
import { Select } from './Select';

const fruit = [
  { id: 'lemon', name: 'Lemon' },
  { id: 'lime', name: 'Lime' },
  { id: 'apple', name: 'Apple' },
];

// Select.FieldError renders only inside a Select, and only while it is invalid (here forced invalid).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Select/FieldError',
  component: SelectFieldError,
  args: { children: 'Choose a fruit.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Select placeholder="Pick a fruit" isInvalid className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Description>Seasonal only.</Select.Description>
      <Select.FieldError {...args} />
      <Select.Popover>
        <Select.ListBox items={fruit}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
      </Select.Popover>
    </Select>
  ),
});

export const Default = meta.story({});
