import preview from '@abmex/storybook/preview';
import { useRef, useState } from 'react';
import { ListDropTargetDelegate } from 'react-aria/ListDropTargetDelegate';
import { ListKeyboardDelegate } from 'react-aria/ListKeyboardDelegate';
import { mergeProps } from 'react-aria/mergeProps';
import { useListBox, useOption } from 'react-aria/useListBox';
import { Item } from 'react-stately/Item';
import { useDraggableCollectionState, type DraggableCollectionState } from 'react-stately/useDraggableCollectionState';
import { useDroppableCollectionState, type DroppableCollectionState } from 'react-stately/useDroppableCollectionState';
import { useListState, type ListState } from 'react-stately/useListState';
import { Text } from '../../components/Text';
import { useFocusRing } from '../useFocusRing';
import { useDropIndicator, type DropIndicatorProps } from '../useDropIndicator';
import { useDraggableCollection } from '.';
import { useDraggableItem } from '../useDraggableItem';
import { useDroppableCollection, type DroppableCollectionOptions } from '../useDroppableCollection';
import { useDroppableItem } from '../useDroppableItem';

interface Row { id: string; name: string }

const ROWS: Row[] = [
  { id: 'brief', name: 'brief.md' },
  { id: 'budget', name: 'budget.xlsx' },
  { id: 'logo', name: 'logo.svg' },
  { id: 'notes', name: 'notes.txt' },
  { id: 'deck', name: 'deck.key' },
];

function DropIndicator({ dropState, ...props }: DropIndicatorProps & { dropState: DroppableCollectionState }) {
  const ref = useRef<HTMLLIElement>(null);
  const { dropIndicatorProps, isHidden, isDropTarget } = useDropIndicator(props, dropState, ref);
  if (isHidden) return null;
  // Inside a listbox a drop indicator must be an option to keep the ARIA tree valid.
  return <li {...dropIndicatorProps} role="option" ref={ref} data-drop-target={isDropTarget || undefined} className="-my-px h-0.5 rounded-full bg-transparent outline-none data-drop-target:bg-primary" />;
}

interface OptionProps { rowKey: string; isLast: boolean; state: ListState<Row>; dragState: DraggableCollectionState; dropState: DroppableCollectionState }

function Option({ rowKey, isLast, state, dragState, dropState }: OptionProps) {
  const ref = useRef<HTMLLIElement>(null);
  const { optionProps, isSelected } = useOption({ key: rowKey }, state, ref);
  const { dragProps } = useDraggableItem({ key: rowKey }, dragState);
  const isDragging = dragState.isDragging(rowKey);
  const { dropProps, isDropTarget } = useDroppableItem({ target: { type: 'item', key: rowKey, dropPosition: 'on' } }, dropState, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <>
      <DropIndicator target={{ type: 'item', key: rowKey, dropPosition: 'before' }} dropState={dropState} />
      <li
        {...mergeProps(optionProps, dragProps, dropProps, focusProps)}
        ref={ref}
        data-selected={isSelected || undefined}
        data-dragging={isDragging || undefined}
        data-drop-target={isDropTarget || undefined}
        data-focus-visible={isFocusVisible || undefined}
        className="cursor-grab rounded-base px-3 py-1 text-fg outline-none data-selected:bg-primary-soft data-dragging:opacity-muted data-drop-target:bg-primary data-drop-target:text-primary-fg data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width)"
      >
        {state.collection.getItem(rowKey)?.rendered}
      </li>
      {isLast && <DropIndicator target={{ type: 'item', key: rowKey, dropPosition: 'after' }} dropState={dropState} />}
    </>
  );
}

export interface ReorderableListProps {
  /** How many items can be selected; a drag moves every selected item. @default 'multiple' */
  selectionMode?: 'single' | 'multiple';
  /** Stop items from being dragged (useDraggableCollection). @default false */
  isDisabled?: boolean;
  /** Accept a drop onto an item, not only between items (useDroppableItem). @default true */
  acceptItemDrop?: boolean;
}

/**
 * A listbox whose items can be reordered by drag and drop, built from all five
 * React Aria collection drag-and-drop hooks. Drag with a pointer, or focus an item,
 * press Enter to start a keyboard drag, arrow to a drop position and press Enter.
 */
export function ReorderableList({ selectionMode = 'multiple', isDisabled = false, acceptItemDrop = true }: ReorderableListProps) {
  const [rows, setRows] = useState(ROWS);
  const [last, setLast] = useState('no drop yet');
  const ref = useRef<HTMLUListElement>(null);
  const state = useListState<Row>({ items: rows, selectionMode, children: (row) => <Item key={row.id} textValue={row.name}>{row.name}</Item> });
  const { listBoxProps } = useListBox({ 'aria-label': 'Files', shouldSelectOnPressUp: true }, state, ref);
  const name = (key: unknown) => rows.find((r) => r.id === key)?.name ?? String(key);

  const dragState = useDraggableCollectionState({
    collection: state.collection,
    selectionManager: state.selectionManager,
    isDisabled,
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': name(key) })),
  });
  useDraggableCollection({}, dragState, ref);

  const dropOptions: DroppableCollectionOptions = {
    keyboardDelegate: new ListKeyboardDelegate(state.collection, state.disabledKeys, ref),
    dropTargetDelegate: new ListDropTargetDelegate(state.collection, ref),
    shouldAcceptItemDrop: () => acceptItemDrop,
    onReorder: (e) => {
      const moving = rows.filter((r) => e.keys.has(r.id));
      const rest = rows.filter((r) => !e.keys.has(r.id));
      const at = rest.findIndex((r) => r.id === e.target.key) + (e.target.dropPosition === 'after' ? 1 : 0);
      setRows([...rest.slice(0, at), ...moving, ...rest.slice(at)]);
      setLast(`moved ${moving.map((r) => r.name).join(', ')} ${e.target.dropPosition} ${name(e.target.key)}`);
    },
    onItemDrop: (e) => setLast(`dropped ${e.items.length} item(s) on ${name(e.target.key)}`),
  };
  const dropState = useDroppableCollectionState({ ...dropOptions, collection: state.collection, selectionManager: state.selectionManager });
  const { collectionProps } = useDroppableCollection(dropOptions, dropState, ref);

  const keys = [...state.collection].map((node) => String(node.key));
  return (
    <div className="flex flex-col items-start gap-2">
      <ul {...mergeProps(listBoxProps, collectionProps)} ref={ref} className="flex w-56 flex-col gap-1 rounded-base border border-border p-1">
        {keys.map((key, i) => <Option key={key} rowKey={key} isLast={i === keys.length - 1} state={state} dragState={dragState} dropState={dropState} />)}
      </ul>
      <Text as="output" tone="muted" className="font-mono text-sm">{last}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDraggableCollection',
  component: ReorderableList,
  excludeStories: ['ReorderableList'],
  args: { selectionMode: 'multiple', isDisabled: false, acceptItemDrop: true },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useDraggableCollection` makes a collection (list, grid, tree) a drag source: it tracks the drag of its selected items with pointer, keyboard and screen reader parity. Each item calls useDraggableItem. This demo reorders a listbox. [React Aria: useDraggableCollection](https://react-aria.adobe.com/useDraggableCollection)',
      },
    },
  },
});

export const Default = meta.story({});
