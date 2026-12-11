import preview from '@abmex/storybook/preview';
// The reorderable listbox uses all five collection drag-and-drop hooks; it lives with useDraggableCollection's story.
import { ReorderableList } from '../useDraggableCollection/useDraggableCollection.stories';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDroppableCollection',
  component: ReorderableList,
  args: { selectionMode: 'multiple', isDisabled: false, acceptItemDrop: true },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useDroppableCollection` makes a collection a drop target: it finds the drop position under the pointer (or chosen with the keyboard) and calls `onReorder`, `onItemDrop`, `onInsert` or `onRootDrop`. This demo reorders a listbox. [React Aria: useDroppableCollection](https://react-aria.adobe.com/useDroppableCollection)',
      },
    },
  },
});

export const Default = meta.story({});
