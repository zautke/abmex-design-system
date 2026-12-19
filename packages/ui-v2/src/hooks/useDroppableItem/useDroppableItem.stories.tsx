import preview from '@abmex/storybook/preview';
// The reorderable listbox uses all five collection drag-and-drop hooks; it lives with useDraggableCollection's story.
import { ReorderableList } from '../useDraggableCollection/useDraggableCollection.stories';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDroppableItem',
  component: ReorderableList,
  args: { selectionMode: 'multiple', isDisabled: false, acceptItemDrop: true },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useDroppableItem` makes one item of a collection a drop target for a drop *on* the item (turn off acceptItemDrop to see items refuse it). React Aria documents it on [useDroppableCollection](https://react-aria.adobe.com/useDroppableCollection).',
      },
    },
  },
});

export const Default = meta.story({});
