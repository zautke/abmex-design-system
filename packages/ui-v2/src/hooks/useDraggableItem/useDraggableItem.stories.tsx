import preview from '@abmex/storybook/preview';
// The reorderable listbox uses all five collection drag-and-drop hooks; it lives with useDraggableCollection's story.
import { ReorderableList } from '../useDraggableCollection/useDraggableCollection.stories';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDraggableItem',
  component: ReorderableList,
  args: { selectionMode: 'multiple', isDisabled: false, acceptItemDrop: true },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useDraggableItem` makes one item of a collection draggable: it gives the item its drag props and, for screen reader users, a drag description and the keyboard way to start a drag. It works with the collection state from useDraggableCollectionState. Drag a file below. React Aria documents it on [useDraggableCollection](https://react-aria.adobe.com/useDraggableCollection).',
      },
    },
  },
});

export const Default = meta.story({});
