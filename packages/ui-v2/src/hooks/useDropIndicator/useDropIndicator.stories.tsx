import preview from '@abmex/storybook/preview';
// The reorderable listbox uses all five collection drag-and-drop hooks; it lives with useDraggableCollection's story.
import { ReorderableList } from '../useDraggableCollection/useDraggableCollection.stories';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDropIndicator',
  component: ReorderableList,
  args: { selectionMode: 'multiple', isDisabled: false, acceptItemDrop: true },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useDropIndicator` renders the insertion line between items while a drag is over the collection, and makes it a keyboard and screen reader drop target. React Aria documents it on [useDroppableCollection](https://react-aria.adobe.com/useDroppableCollection).',
      },
    },
  },
});

export const Default = meta.story({});
