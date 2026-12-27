import preview from '@abmex/storybook/preview';
import { ListBox } from '../ListBox/ListBox';
import { SelectListBox } from '../../contract/__tests__/parts/Select';
import { Select } from './Select';

const fruit = [
  { id: 'lemon', name: 'Lemon' },
  { id: 'lime', name: 'Lime' },
  { id: 'apple', name: 'Apple' },
];

// Select.ListBox renders only inside the Select Popover; press the trigger to show it; the Open story (canvas only) starts open.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Select/ListBox',
  component: SelectListBox,
  args: { 'aria-label': 'Fruit' },
  argTypes: { className: { control: false }, style: { control: false }, items: { control: false }, children: { control: false } },
  render: (args) => (
    <Select placeholder="Pick a fruit" className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Description>Seasonal only.</Select.Description>
      <Select.FieldError>Choose a fruit.</Select.FieldError>
      <Select.Popover>
        <Select.ListBox {...args} items={fruit}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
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
      <Select.Popover>
        <Select.ListBox {...args} items={fruit}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
      </Select.Popover>
    </Select>
  ),
});
