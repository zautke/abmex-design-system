// React Aria's hooks example for Menu with sections and a submenu, styled with
// ABMEX tokens (story support, not exported). The collection is built from
// React Stately's Item and Section elements.
import { createContext, useContext, useRef, type ReactNode, type RefObject } from 'react';
import { useMenu, useMenuItem, useMenuSection, useMenuTrigger, useSubmenuTrigger, type AriaMenuItemProps, type AriaMenuOptions } from 'react-aria/useMenu';
import { Item } from 'react-stately/Item';
import { Section } from 'react-stately/Section';
import { useMenuTriggerState, useSubmenuTriggerState, type MenuTriggerProps, type RootMenuTriggerState } from 'react-stately/useMenuTriggerState';
import { useTreeState, type TreeProps, type TreeState } from 'react-stately/useTreeState';
import { Button } from './button';
import { Popover } from './overlay';
import { look, useMark } from './shared';

type Node<T> = NonNullable<ReturnType<TreeState<T>['collection']['getItem']>>;

// The root trigger state: every submenu trigger opens its submenu through it.
const RootMenuStateContext = createContext<RootMenuTriggerState | null>(null);

export interface MenuProps extends AriaMenuOptions<object>, Omit<TreeProps<object>, 'children'> {
  children: TreeProps<object>['children'];
  /** Set when a submenu trigger needs the menu element. */
  menuRef?: RefObject<HTMLUListElement | null>;
}

export function Menu({ menuRef, ...props }: MenuProps) {
  const state = useTreeState(props);
  const ownRef = useRef<HTMLUListElement>(null);
  const ref = menuRef ?? ownRef;
  const { menuProps } = useMenu(props, state, ref);
  return (
    <ul {...menuProps} {...useMark('useMenu')} ref={ref} className={`m-0 flex min-w-44 list-none flex-col gap-0.5 rounded-base p-0 outline-none ${look.mark}`}>
      {[...state.collection].map((item) =>
        item.type === 'section' ? <MenuSection key={item.key} section={item} state={state} menuRef={ref} /> : <MenuEntry key={item.key} item={item} state={state} menuRef={ref} />,
      )}
    </ul>
  );
}

interface EntryProps<T> {
  item: Node<T>;
  state: TreeState<T>;
  menuRef: RefObject<HTMLUListElement | null>;
}

/** An item with children opens a submenu; any other item is a plain menu item. */
function MenuEntry<T>({ item, state, menuRef }: EntryProps<T>) {
  return item.hasChildNodes ? <SubmenuTrigger item={item} state={state} menuRef={menuRef} /> : <MenuItem item={item} state={state} />;
}

export function MenuSection<T>({ section, state, menuRef }: { section: Node<T>; state: TreeState<T>; menuRef: RefObject<HTMLUListElement | null> }) {
  const { itemProps, headingProps, groupProps } = useMenuSection({ heading: section.rendered, 'aria-label': section['aria-label'] });
  return (
    <li {...itemProps} {...useMark('useMenuSection')} className={`rounded-base ${look.mark}`}>
      {section.rendered && <span {...headingProps} className={`block ${look.sectionHeading}`}>{section.rendered}</span>}
      <ul {...groupProps} className="m-0 flex list-none flex-col gap-0.5 p-0">
        {[...state.collection.getChildren!(section.key)].map((node) => <MenuEntry key={node.key} item={node} state={state} menuRef={menuRef} />)}
      </ul>
    </li>
  );
}

export interface MenuItemProps<T> {
  item: Node<T>;
  state: TreeState<T>;
  /** Props from useSubmenuTrigger when the item opens a submenu. */
  triggerProps?: Partial<AriaMenuItemProps>;
  itemRef?: RefObject<HTMLLIElement | null>;
  /** The hook whose story rings this item. */
  hook?: string;
}

export function MenuItem<T>({ item, state, triggerProps, itemRef, hook = 'useMenuItem' }: MenuItemProps<T>) {
  const ownRef = useRef<HTMLLIElement>(null);
  const ref = itemRef ?? ownRef;
  const { menuItemProps, isFocused, isDisabled } = useMenuItem({ key: item.key, ...triggerProps }, state, ref);
  return (
    <li {...menuItemProps} {...useMark(hook)} ref={ref} className={`${look.option} justify-between ${look.mark}`} data-focused={isFocused || undefined} data-disabled={isDisabled || undefined}>
      {item.rendered}
      {item.hasChildNodes && <span aria-hidden="true">▸</span>}
    </li>
  );
}

export function SubmenuTrigger<T>({ item, state, menuRef }: EntryProps<T>) {
  const root = useContext(RootMenuStateContext)!;
  const submenuState = useSubmenuTriggerState({ triggerKey: item.key }, root);
  const triggerRef = useRef<HTMLLIElement>(null);
  const submenuRef = useRef<HTMLUListElement>(null);
  const { submenuTriggerProps, submenuProps, popoverProps } = useSubmenuTrigger<object>({ node: item, parentMenuRef: menuRef, submenuRef }, submenuState, triggerRef);
  return (
    <>
      <MenuItem item={item} state={state} itemRef={triggerRef} triggerProps={{ ...submenuTriggerProps, onAction: undefined }} hook="useSubmenuTrigger" />
      {submenuState.isOpen && (
        <Popover {...popoverProps} state={submenuState} triggerRef={triggerRef} placement="end top">
          {/* The submenu is built from the trigger item's own child items. */}
          <Menu {...submenuProps} menuRef={submenuRef}>{(item.props as { children: TreeProps<object>['children'] }).children}</Menu>
        </Popover>
      )}
    </>
  );
}

export interface MenuButtonProps extends MenuTriggerProps, Omit<AriaMenuOptions<object>, 'children'> {
  label?: ReactNode;
  children: TreeProps<object>['children'];
}

export function MenuButton({ label, ...props }: MenuButtonProps) {
  const state = useMenuTriggerState(props);
  const ref = useRef<HTMLButtonElement>(null);
  const { menuTriggerProps, menuProps } = useMenuTrigger<object>({}, state, ref);
  return (
    <RootMenuStateContext.Provider value={state}>
      <span {...useMark('useMenuTrigger')} className={`inline-flex rounded-base ${look.mark}`}>
        <Button {...menuTriggerProps} buttonRef={ref}>{label}<span aria-hidden="true">▾</span></Button>
      </span>
      {state.isOpen && (
        <Popover state={state} triggerRef={ref} placement="bottom start">
          <Menu {...props} {...menuProps} />
        </Popover>
      )}
    </RootMenuStateContext.Provider>
  );
}

/** The Menu example: two sections, the second with a submenu. */
export function MenuExample(props: Omit<MenuButtonProps, 'children'>) {
  return (
    <MenuButton label="Actions" {...props}>
      <Section key="edit" title="Edit">
        <Item key="cut">Cut</Item>
        <Item key="copy">Copy</Item>
        <Item key="paste">Paste</Item>
      </Section>
      <Section key="more" title="More">
        <Item key="share" title="Share">
          <Item key="email">Email</Item>
          <Item key="sms">SMS</Item>
          <Item key="link">Copy link</Item>
        </Item>
        <Item key="delete">Delete</Item>
      </Section>
    </MenuButton>
  );
}
