import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Header } from '../Header/Header';
import { ListBox } from '../ListBox/ListBox';
import { Select } from './Select';

const fruit = [
  { id: 'lemon', name: 'Lemon' },
  { id: 'lime', name: 'Lime' },
  { id: 'apple', name: 'Apple' },
];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Select',
  component: Select,
  args: { placeholder: 'Pick a fruit', isDisabled: false, isRequired: false, unstyled: false, onSelectionChange: fn() },
  argTypes: {
    isInvalid: { control: 'boolean' },
    selectedKey: { control: false },
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <Select {...args} className="max-w-64">
      <Select.Label>Fruit</Select.Label>
      <Select.Trigger>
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
export const Invalid = meta.story({ args: { isInvalid: true } });
export const Disabled = meta.story({ args: { isDisabled: true } });

/** Second composition: label after trigger, sections, ghost trigger. */
export const Sections = meta.story({
  render: (args) => (
    <Select {...args} className="max-w-64">
      <Select.Trigger variant="ghost">
        <Select.Indicator />
        <Select.Value />
      </Select.Trigger>
      <Select.Label className="text-fg-muted">Fruit, by family</Select.Label>
      <Select.Popover>
        <Select.ListBox>
          <ListBox.Section>
            <Header>Citrus</Header>
            <ListBox.Item id="lemon">Lemon</ListBox.Item>
            <ListBox.Item id="lime">Lime</ListBox.Item>
          </ListBox.Section>
          <ListBox.Section>
            <Header>Orchard</Header>
            <ListBox.Item id="apple">Apple</ListBox.Item>
          </ListBox.Section>
        </Select.ListBox>
      </Select.Popover>
    </Select>
  ),
});
