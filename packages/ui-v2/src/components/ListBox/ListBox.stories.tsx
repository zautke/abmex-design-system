import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Header } from '../Header/Header';
import { ListBox } from './ListBox';

const people = [
  { id: 'ada', name: 'Ada Lovelace' },
  { id: 'grace', name: 'Grace Hopper' },
  { id: 'alan', name: 'Alan Turing' },
];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ListBox',
  component: ListBox,
  args: { 'aria-label': 'People', selectionMode: 'single', unstyled: false, onSelectionChange: fn(), onAction: fn() },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    selectedKeys: { control: false },
    items: { control: false },
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <ListBox {...args} items={people} className="max-w-64 border border-border rounded-base">
      {(person) => <ListBox.Item id={person.id}>{person.name}</ListBox.Item>}
    </ListBox>
  ),
});

export const Default = meta.story({});
export const Multiple = meta.story({ args: { selectionMode: 'multiple' } });

/** Second composition: static items in sections with ABMEX Headers, one disabled. */
export const Sections = meta.story({
  render: (args) => (
    <ListBox {...args} className="max-w-64 border border-border rounded-base">
      <ListBox.Section>
        <Header>Citrus</Header>
        <ListBox.Item id="lemon">Lemon</ListBox.Item>
        <ListBox.Item id="lime">Lime</ListBox.Item>
      </ListBox.Section>
      <ListBox.Section>
        <Header>Orchard</Header>
        <ListBox.Item id="apple">Apple</ListBox.Item>
        <ListBox.Item id="pear" isDisabled>Pear (out of season)</ListBox.Item>
      </ListBox.Section>
    </ListBox>
  ),
});
