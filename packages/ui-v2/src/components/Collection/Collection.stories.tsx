import preview from '@abmex/storybook/preview';
import type { ReactElement } from 'react';
import { Collection as CollectionDocs } from '../../contract/__tests__/parts/Reexports';
import { Header } from '../Header/Header';
import { ListBox } from '../ListBox/ListBox';
import { Collection, type CollectionProps } from './index';

interface Fruit { id: string; name: string }

// Collection renders no element: the story shows it mapping the `items` control to the items of
// one ListBox section, next to a section written as static JSX.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Collection',
  component: CollectionDocs as (props: CollectionProps<Fruit>) => ReactElement | null,
  args: {
    items: [
      { id: 'lemon', name: 'Lemon' },
      { id: 'lime', name: 'Lime' },
      { id: 'orange', name: 'Orange' },
    ],
  },
  argTypes: {
    items: { control: 'object' },
    children: { control: false },
    dependencies: { control: false },
    idScope: { control: false },
    addIdAndValue: { control: false },
  },
  parameters: { docs: { source: { type: 'code' } } },
});

export const Default = meta.story({
  render: (args) => (
    <ListBox aria-label="Fruit" selectionMode="single" className="max-w-64 border border-border rounded-base">
      <ListBox.Section id="citrus">
        <Header>Citrus</Header>
        <Collection {...args}>{(fruit) => <ListBox.Item id={fruit.id}>{fruit.name}</ListBox.Item>}</Collection>
      </ListBox.Section>
      <ListBox.Section id="orchard">
        <Header>Orchard</Header>
        <ListBox.Item id="apple">Apple</ListBox.Item>
        <ListBox.Item id="pear">Pear</ListBox.Item>
      </ListBox.Section>
    </ListBox>
  ),
});
