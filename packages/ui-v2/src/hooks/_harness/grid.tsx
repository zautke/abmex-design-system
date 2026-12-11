// React Aria's hooks examples for Tabs, TagGroup, GridList and Tree, styled with
// ABMEX tokens (story support, not exported). Collections are built from React
// Stately's Item and Section elements.
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { useFocusRing } from 'react-aria/useFocusRing';
import {
  useGridList,
  useGridListItem,
  useGridListSection,
  useGridListSelectionCheckbox,
  type AriaGridListOptions,
} from 'react-aria/useGridList';
import { useTab, useTabList, useTabPanel, type AriaTabListOptions } from 'react-aria/useTabList';
import { useTag, useTagGroup, type AriaTagGroupProps } from 'react-aria/useTagGroup';
import { useTree, useTreeItem, type AriaTreeOptions } from 'react-aria/useTree';
import { Item } from 'react-stately/Item';
import { Section } from 'react-stately/Section';
import { useListState, type ListProps, type ListState } from 'react-stately/useListState';
import { useTabListState, type TabListState, type TabListStateOptions } from 'react-stately/useTabListState';
import { useTreeState, type TreeProps, type TreeState } from 'react-stately/useTreeState';
import { Button } from './button';
import { look, useMark } from './shared';
import { Checkbox } from './toggle';

type Node<T> = NonNullable<ReturnType<ListState<T>['collection']['getItem']>>;

const row = `flex cursor-default items-center gap-2 rounded-base px-2 py-1 text-sm text-fg outline-none data-selected:bg-primary-soft data-selected:text-primary-soft-fg data-disabled:opacity-disabled data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width) ${look.mark}`;

export interface TabsProps extends AriaTabListOptions<object>, Omit<TabListStateOptions<object>, 'children'> {}

export function Tabs(props: TabsProps) {
  const state = useTabListState<object>({
    // A default key makes the server render the selected tab and its panel, as the client does.
    defaultSelectedKey: 'founding',
    ...props,
    children: [
      <Item key="founding" title="Founding of Rome">Arma virumque cano, Troiae qui primus ab oris.</Item>,
      <Item key="monarchy" title="Monarchy and Republic">Senatus Populusque Romanus.</Item>,
      <Item key="empire" title="Empire">Alea jacta est.</Item>,
    ],
  });
  const ref = useRef<HTMLDivElement>(null);
  const { tabListProps } = useTabList(props, state, ref);
  const vertical = props.orientation === 'vertical';
  return (
    <div className={`flex gap-3 ${vertical ? 'flex-row' : 'flex-col'}`}>
      <div {...tabListProps} {...useMark('useTabList')} ref={ref} className={`flex gap-1 border-border ${vertical ? 'flex-col border-e pe-2' : 'border-b pb-1'} ${look.mark}`}>
        {[...state.collection].map((item) => <Tab key={item.key} item={item} state={state} />)}
      </div>
      {/* Re-mount the panel when the selection changes so DOM state is not shared between tabs. */}
      <TabPanel key={state.selectedItem?.key} state={state} />
    </div>
  );
}

export function Tab({ item, state }: { item: Node<object>; state: TabListState<object> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { tabProps, isSelected, isDisabled } = useTab({ key: item.key }, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <div
      {...mergeProps(tabProps, focusProps)}
      {...useMark('useTab')}
      ref={ref}
      className={`${row} data-selected:font-medium`}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      data-focus-visible={isFocusVisible || undefined}>
      {item.rendered}
    </div>
  );
}

export function TabPanel({ state }: { state: TabListState<object> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { tabPanelProps } = useTabPanel({}, state, ref);
  return (
    <div {...tabPanelProps} {...useMark('useTabPanel')} ref={ref} className={`w-72 rounded-base p-2 text-sm text-fg-muted ${look.focusRing} focus-visible:outline-solid focus-visible:outline-focus ${look.mark}`}>
      {state.selectedItem?.props.children}
    </div>
  );
}

export interface TagGroupProps extends Omit<AriaTagGroupProps<object>, 'children'> {
  /** Whether tags can be removed (adds remove buttons and Delete key support). */
  allowsRemoving?: boolean;
}

export function TagGroup({ allowsRemoving, ...props }: TagGroupProps) {
  const [tags, setTags] = useState(['News', 'Travel', 'Gaming', 'Shopping']);
  const onRemove = allowsRemoving ? (keys: Set<unknown>) => setTags((t) => t.filter((tag) => !keys.has(tag))) : undefined;
  const ref = useRef<HTMLDivElement>(null);
  const state = useListState({ ...props, items: tags.map((name) => ({ name })), children: (tag) => <Item key={tag.name}>{tag.name}</Item> });
  const { gridProps, labelProps, descriptionProps } = useTagGroup({ ...props, onRemove }, state, ref);
  return (
    <div className="flex flex-col gap-1">
      <span {...labelProps} className={look.label}>{props.label}</span>
      <div {...gridProps} {...useMark('useTagGroup')} ref={ref} className={`flex flex-wrap gap-1 rounded-base ${look.mark}`}>
        {[...state.collection].map((item) => <Tag key={item.key} item={item} state={state} />)}
      </div>
      {props.description && <span {...descriptionProps} className={look.description}>{props.description}</span>}
    </div>
  );
}

export function Tag({ item, state }: { item: Node<object>; state: ListState<object> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { focusProps, isFocusVisible } = useFocusRing({ within: false });
  const { rowProps, gridCellProps, removeButtonProps, allowsRemoving, isSelected, isDisabled } = useTag({ item }, state, ref);
  return (
    <div
      {...mergeProps(rowProps, focusProps)}
      {...useMark('useTag')}
      ref={ref}
      className={`${row} border border-border`}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      data-focus-visible={isFocusVisible || undefined}>
      <div {...gridCellProps} className="contents">
        {item.rendered}
        {allowsRemoving && <Button {...removeButtonProps}>✕</Button>}
      </div>
    </div>
  );
}

export interface GridListProps extends Omit<AriaGridListOptions<object>, 'children'>, Omit<ListProps<object>, 'children'> {}

export function GridList(props: GridListProps) {
  const state = useListState<object>({
    ...props,
    children: [
      <Section key="recent" aria-label="Recent">
        <Item key="charizard" textValue="Charizard">Charizard</Item>
        <Item key="blastoise" textValue="Blastoise">Blastoise</Item>
      </Section>,
      <Section key="older" aria-label="Older">
        <Item key="venusaur" textValue="Venusaur">Venusaur</Item>
        <Item key="pikachu" textValue="Pikachu">Pikachu</Item>
      </Section>,
    ],
  });
  const ref = useRef<HTMLDivElement>(null);
  const { gridProps } = useGridList(props, state, ref);
  return (
    <div {...gridProps} {...useMark('useGridList')} ref={ref} className={`flex w-64 flex-col gap-1 rounded-base border border-border p-1 ${look.mark}`}>
      {[...state.collection].map((section) => <GridListSection key={section.key} section={section} state={state} />)}
    </div>
  );
}

export function GridListSection({ section, state }: { section: Node<object>; state: ListState<object> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { rowProps, rowHeaderProps, rowGroupProps } = useGridListSection({ 'aria-label': section['aria-label'] }, state, ref);
  return (
    <div {...rowGroupProps} {...useMark('useGridListSection')} ref={ref} className={`flex flex-col gap-0.5 rounded-base ${look.mark}`}>
      <div {...rowProps}>
        <div {...rowHeaderProps} className={look.sectionHeading}>{section['aria-label']}</div>
      </div>
      {[...section.childNodes].map((node) => <GridListItem key={node.key} node={node} state={state} />)}
    </div>
  );
}

export function GridListItem({ node, state }: { node: Node<object>; state: ListState<object> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { rowProps, gridCellProps, isSelected, isDisabled } = useGridListItem({ node }, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  const showCheckbox = state.selectionManager.selectionMode !== 'none' && state.selectionManager.selectionBehavior === 'toggle';
  return (
    <div
      {...mergeProps(rowProps, focusProps)}
      {...useMark('useGridListItem')}
      ref={ref}
      className={row}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      data-focus-visible={isFocusVisible || undefined}>
      <div {...gridCellProps} className="flex items-center gap-2">
        {showCheckbox && <GridListCheckbox node={node} state={state} />}
        {node.rendered}
      </div>
    </div>
  );
}

export function GridListCheckbox({ node, state }: { node: Node<object>; state: ListState<object> }) {
  const { checkboxProps } = useGridListSelectionCheckbox({ key: node.key }, state);
  return (
    <span {...useMark('useGridListSelectionCheckbox')} className={`inline-flex rounded-base ${look.mark}`}>
      <Checkbox {...checkboxProps} />
    </span>
  );
}

export interface TreeExampleProps extends AriaTreeOptions<object>, Omit<TreeProps<object>, 'children'> {}

export function Tree(props: TreeExampleProps) {
  const state = useTreeState<object>({
    defaultExpandedKeys: ['documents'],
    ...props,
    children: [
      <Item key="documents" title="Documents">
        <Item key="project" title="Project">
          <Item key="report">Weekly report</Item>
        </Item>
        <Item key="budget">Budget</Item>
      </Item>,
      <Item key="photos" title="Photos">
        <Item key="trip">Trip</Item>
      </Item>,
      <Item key="readme">Readme</Item>,
    ],
  });
  // useTreeItem reads a row's siblings through collection.getChildren, which the
  // Item-built tree collection lacks: give it one over each node's childNodes.
  const tree = useMemo<TreeState<object>>(() => {
    const collection = Object.assign(Object.create(state.collection), { getChildren: (key: unknown) => state.collection.getItem(key as never)?.childNodes ?? [] });
    return { ...state, collection };
  }, [state]);
  const ref = useRef<HTMLDivElement>(null);
  const { gridProps } = useTree(props, tree, ref);
  // A treegrid lists its visible rows flat; aria-level, aria-expanded and aria-posinset give the hierarchy.
  const rows: ReactNode[] = [];
  const visit = (nodes: Iterable<Node<object>>) => {
    for (const node of nodes) {
      rows.push(<TreeItem key={node.key} node={node} state={tree} />);
      if (node.hasChildNodes && state.expandedKeys.has(node.key)) visit(node.childNodes);
    }
  };
  visit(state.collection);
  return (
    <div {...gridProps} {...useMark('useTree')} ref={ref} className={`flex w-64 flex-col gap-0.5 rounded-base border border-border p-1 ${look.mark}`}>
      {rows}
    </div>
  );
}

export function TreeItem({ node, state }: { node: Node<object>; state: TreeState<object> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { rowProps, gridCellProps, expandButtonProps, isSelected, isDisabled } = useTreeItem({ node, hasChildItems: node.hasChildNodes }, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  const expanded = state.expandedKeys.has(node.key);
  return (
    <div
      {...mergeProps(rowProps, focusProps)}
      {...useMark('useTreeItem')}
      ref={ref}
      className={row}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      data-focus-visible={isFocusVisible || undefined}>
      <div {...gridCellProps} className="flex items-center gap-1" style={{ paddingInlineStart: `${node.level * 1.25}rem` }}>
        {node.hasChildNodes ? <Button {...expandButtonProps}>{expanded ? '▾' : '▸'}</Button> : <span className="w-8" />}
        {node.rendered}
      </div>
    </div>
  );
}
