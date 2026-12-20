import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { SelectPopover } from '../../contract/__tests__/parts/Select';
import { Select } from './Select';

const fruit = [
  { id: 'lemon', name: 'Lemon' },
  { id: 'lime', name: 'Lime' },
  { id: 'apple', name: 'Apple' },
];

// Select.Popover renders only inside a Select; press the trigger to open it; the Open story (canvas only) starts open.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Select/Popover',
  component: SelectPopover,
  args: { placement: 'bottom start', offset: 4 },
  argTypes: { className: { control: false }, style: { control: false }, placement: { control: 'select', options: ['bottom start', 'bottom', 'bottom end', 'top start', 'top', 'top end'] } },
  render: (args) => (
    <Select placeholder="Pick a fruit" className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Description>Seasonal only.</Select.Description>
      <Select.FieldError>Choose a fruit.</Select.FieldError>
      <Select.Popover {...args}>
        <Select.ListBox items={fruit}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
      </Select.Popover>
    </Select>
  ),
});

export const Default = meta.story({});

/** The Select starts open, so the part shows without a press. Canvas only: an open Select hides the rest of a Docs page. */
export const Open = meta.story({
  tags: ['!autodocs'],
  render: (args) => (
    <Select placeholder="Pick a fruit" defaultOpen className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Description>Seasonal only.</Select.Description>
      <Select.FieldError>Choose a fruit.</Select.FieldError>
      <Select.Popover {...args}>
        <Select.ListBox items={fruit}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
      </Select.Popover>
    </Select>
  ),
});
