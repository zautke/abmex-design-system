import preview from '@abmex/storybook/preview';
import { DropIndicator } from '../../contract/__tests__/parts/GridList';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useListData } from '../../hooks/useListData';
import { Button } from '../Button/Button';
import { GridList, type GridListDropIndicatorProps } from './GridList';

const people = ['Ada Lovelace', 'Grace Hopper', 'Katherine Johnson', 'Margaret Hamilton'].map((name) => ({ id: name.toLowerCase().replaceAll(' ', '-'), name }));

/** A reorderable GridList: drag a row (or press its drag button, then Enter) and the indicator shows where it will land. */
function Reorderable(props: Partial<GridListDropIndicatorProps>) {
  const list = useListData({ initialItems: people });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: (event) => (event.target.dropPosition === 'before' ? list.moveBefore(event.target.key, event.keys) : list.moveAfter(event.target.key, event.keys)),
    renderDropIndicator: (target) => <GridList.DropIndicator {...props} target={target} />,
  });
  return (
    <GridList aria-label="People, in order" items={list.items} selectionMode="multiple" dragAndDropHooks={dragAndDropHooks} className="max-w-80 border border-border rounded-base">
      {(person) => (
        <GridList.Item id={person.id} textValue={person.name}>
          <Button slot="drag" size="sm" variant="ghost" aria-label={`Move ${person.name}`}>≡</Button>
          {person.name}
        </GridList.Item>
      )}
    </GridList>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/GridList/DropIndicator',
  component: DropIndicator,
  // `target` (required) comes from renderDropIndicator; the render passes it.
  args: { target: undefined, className: '' },
  argTypes: { target: { control: false }, className: { control: 'text' }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => <Reorderable {...args} />,
});

export const Default = meta.story({});
