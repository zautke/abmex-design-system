import preview from '@abmex/storybook/preview';
import { useRef } from 'react';
import { Button } from '../../components/Button/Button';
import { ListBox } from '../../components/ListBox/ListBox';
import { SearchField } from '../../components/SearchField/SearchField';
import { Text } from '../../components/Text/Text';
import { useFilter } from '../useFilter';
import { useListData } from './index';

const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Edsger Dijkstra', 'Barbara Liskov'].map((name) => ({ id: name.toLowerCase().replace(' ', '-'), name }));

/** Calls useListData and renders the list it manages in an ABMEX ListBox. */
function ListDataDemo({ initialFilterText, selectionMode }: { initialFilterText: string; selectionMode: 'single' | 'multiple' }) {
  const { contains } = useFilter({ sensitivity: 'base' });
  const added = useRef(0);
  const list = useListData({ initialItems: people, initialFilterText, getKey: (person) => person.id, filter: (person, text) => contains(person.name, text) });
  const selected = list.selectedKeys === 'all' ? list.items.map((person) => person.id) : [...list.selectedKeys];
  return (
    <div className="grid max-w-80 gap-2">
      <SearchField value={list.filterText} onChange={list.setFilterText}>
        <SearchField.Label>Filter</SearchField.Label>
        <SearchField.Input />
      </SearchField>
      <ListBox aria-label="People" items={list.items} selectionMode={selectionMode} selectedKeys={list.selectedKeys} onSelectionChange={list.setSelectedKeys} className="rounded-base border border-border">
        {(person) => <ListBox.Item id={person.id}>{person.name}</ListBox.Item>}
      </ListBox>
      <div className="flex flex-wrap gap-1">
        <Button size="sm" onPress={() => { added.current += 1; list.append({ id: `new-${added.current}`, name: `New person ${added.current}` }); }}>Add</Button>
        <Button size="sm" variant="outline" isDisabled={!selected.length} onPress={() => list.removeSelectedItems()}>Remove selected</Button>
        <Button size="sm" variant="outline" isDisabled={!selected.length || !list.items.length} onPress={() => list.moveBefore(list.items[0]!.id, selected)}>Move to top</Button>
      </div>
      <Text tone="muted" size="sm">{list.items.length} shown, {selected.length} selected</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useListData',
  args: { initialFilterText: '', selectionMode: 'multiple' as 'single' | 'multiple' },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component: `**useListData** keeps a list's items, selection and filter text in state and returns the operations to change them (\`append\`, \`insert\`, \`remove\`, \`removeSelectedItems\`, \`move\`, \`moveBefore\`, \`update\`, \`setFilterText\`, \`setSelectedKeys\`). Feed \`items\`, \`selectedKeys\` and \`onSelectionChange\` to a collection such as ListBox, GridList or Table.

From React Stately through React Aria Components (\`react-aria-components/useListData\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [useListData](https://react-aria.adobe.com/useListData).

\`\`\`tsx
const list = useListData({ initialItems, getKey: (item) => item.id, filter: (item, text) => contains(item.name, text) });
<ListBox items={list.items} selectedKeys={list.selectedKeys} onSelectionChange={list.setSelectedKeys}>…</ListBox>
\`\`\``,
      },
    },
  },
  render: ({ initialFilterText, selectionMode }) => <ListDataDemo initialFilterText={initialFilterText} selectionMode={selectionMode} />,
});

export const Default = meta.story({});
