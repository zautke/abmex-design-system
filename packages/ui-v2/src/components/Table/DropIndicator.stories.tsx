import preview from '@abmex/storybook/preview';
import { DropIndicator } from '../../contract/__tests__/parts/Table';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useListData } from '../../hooks/useListData';
import { Button } from '../Button/Button';
import { Table, type TableDropIndicatorProps } from './Table';

const people = ['Ada Lovelace', 'Grace Hopper', 'Katherine Johnson', 'Margaret Hamilton'].map((name) => ({ id: name.toLowerCase().replaceAll(' ', '-'), name }));

/** A reorderable Table: drag a row (or press its drag button, then Enter) and the indicator shows where it will land. */
function Reorderable(props: Partial<TableDropIndicatorProps>) {
  const list = useListData({ initialItems: people });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: (event) => (event.target.dropPosition === 'before' ? list.moveBefore(event.target.key, event.keys) : list.moveAfter(event.target.key, event.keys)),
    renderDropIndicator: (target) => <Table.DropIndicator {...props} target={target} />,
  });
  return (
    <Table aria-label="People, in order" selectionMode="multiple" dragAndDropHooks={dragAndDropHooks} className="max-w-2xl">
      <Table.Header>
        <Table.Column id="drag">Move</Table.Column>
        <Table.Column id="name" isRowHeader>Name</Table.Column>
      </Table.Header>
      <Table.Body items={list.items}>
        {(person) => (
          <Table.Row id={person.id}>
            <Table.Cell><Button slot="drag" size="sm" variant="ghost" aria-label={`Move ${person.name}`}>≡</Button></Table.Cell>
            <Table.Cell>{person.name}</Table.Cell>
          </Table.Row>
        )}
      </Table.Body>
    </Table>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Table/DropIndicator',
  component: DropIndicator,
  // `target` (required) comes from renderDropIndicator; the render passes it.
  args: { target: undefined, className: '' },
  argTypes: { target: { control: false }, className: { control: 'text' }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => <Reorderable {...args} />,
});

export const Default = meta.story({});
