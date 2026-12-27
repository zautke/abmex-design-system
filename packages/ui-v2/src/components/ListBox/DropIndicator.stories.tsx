import preview from '@abmex/storybook/preview';
import { DropIndicator } from '../../contract/__tests__/parts/ListBox';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useListData } from '../../hooks/useListData';
import { ListBox, type ListBoxDropIndicatorProps } from './ListBox';

const people = ['Ada Lovelace', 'Grace Hopper', 'Katherine Johnson', 'Margaret Hamilton'].map((name) => ({ id: name.toLowerCase().replaceAll(' ', '-'), name }));

/** A reorderable ListBox: drag an item (or focus one and press Enter) and the indicator shows where it will land. */
function Reorderable(props: Partial<ListBoxDropIndicatorProps>) {
  const list = useListData({ initialItems: people });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: (event) => (event.target.dropPosition === 'before' ? list.moveBefore(event.target.key, event.keys) : list.moveAfter(event.target.key, event.keys)),
    renderDropIndicator: (target) => <ListBox.DropIndicator {...props} target={target} />,
  });
  return (
    <ListBox aria-label="People, in order" items={list.items} selectionMode="multiple" dragAndDropHooks={dragAndDropHooks} className="max-w-64 border border-border rounded-base">
      {(person) => <ListBox.Item id={person.id}>{person.name}</ListBox.Item>}
    </ListBox>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ListBox/DropIndicator',
  component: DropIndicator,
  // `target` (required) comes from renderDropIndicator; the render passes it.
  args: { target: undefined, className: '' },
  argTypes: { target: { control: false }, className: { control: 'text' }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => <Reorderable {...args} />,
});

export const Default = meta.story({});
