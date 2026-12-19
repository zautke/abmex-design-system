// DropdownMenu — a menu of actions and choices opened from a button. Compound
// over the engine's Dropdown (React Aria MenuTrigger + Popover + Menu): arrow
// keys move between items, typeahead works, Escape closes and focus returns to
// the trigger; checkbox and radio items announce their state; submenus open
// with ArrowRight. Content renders in a portal on the `layer-dropdown`
// stacking layer.
import { createContext, use, useId } from 'react';
import type { CSSProperties, ReactElement, ReactNode, Ref } from 'react';
import { Dropdown, Header, Separator as EngineSeparator } from '@heroui/react';
import { createCompound, OrphanPartError, placementOf } from '../../internal/compound';
import type { Align, CompoundContract, Side } from '../../internal/compound';

export type DropdownMenuPart =
  | 'trigger' | 'content' | 'item' | 'checkboxItem' | 'radioGroup' | 'radioItem' | 'indicator'
  | 'label' | 'separator' | 'shortcut' | 'group' | 'sub' | 'subTrigger' | 'subContent';

export interface DropdownMenuProps extends CompoundContract<DropdownMenuPart> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}
interface PartBase { className?: string; style?: CSSProperties; children?: ReactNode }
export interface DropdownMenuTriggerProps extends PartBase {
  ref?: Ref<HTMLButtonElement>;
  disabled?: boolean;
  'aria-label'?: string;
}
export interface DropdownMenuContentProps extends PartBase {
  side?: Side;
  align?: Align;
  /** Distance from the trigger in pixels. Default 4. */
  sideOffset?: number;
  /** Accessible name for the menu; defaults to the trigger's name. */
  'aria-label'?: string;
}
interface ItemBase extends PartBase {
  disabled?: boolean;
  /** Indent to line up with items that show an indicator. */
  inset?: boolean;
  /** Text used for typeahead when children are not plain text. */
  textValue?: string;
}
export interface DropdownMenuItemProps extends ItemBase {
  onAction?: () => void;
  /** Link target; the item renders as a link. */
  href?: string;
}
export interface DropdownMenuCheckboxItemProps extends ItemBase {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}
export interface DropdownMenuRadioGroupProps extends PartBase {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  'aria-label'?: string;
}
export interface DropdownMenuRadioItemProps extends ItemBase { value: string }
export type DropdownMenuLabelProps = PartBase & { inset?: boolean };
export type DropdownMenuSeparatorProps = Omit<PartBase, 'children'>;
export type DropdownMenuShortcutProps = PartBase;
export interface DropdownMenuGroupProps extends PartBase { 'aria-label'?: string }
export interface DropdownMenuSubProps { children: [ReactElement, ReactElement] }
export type DropdownMenuSubTriggerProps = ItemBase;
export type DropdownMenuSubContentProps = DropdownMenuContentProps;

const { Context, useCompound, partProps } = createCompound<DropdownMenuPart>('DropdownMenu');
// The engine positions floating content with an inline z-index, which no class
// can beat, so the stacking-layer token is applied inline.
const LAYER = 'var(--layer-dropdown)';
const ITEM = 'relative flex cursor-default select-none items-center gap-2 rounded-base px-2 py-1.5 text-sm text-fg outline-none data-[focused]:bg-surface-2 data-[disabled]:opacity-50';
const INSET = 'ps-8';

function DropdownMenuRoot({ open, defaultOpen, onOpenChange, unstyled, slotProps, children }: DropdownMenuProps) {
  return (
    <Context value={{ unstyled, slotProps }}>
      <Dropdown isOpen={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>{children}</Dropdown>
    </Context>
  );
}

function Trigger({ disabled, ...own }: DropdownMenuTriggerProps) {
  const props = partProps(useCompound('Trigger'), 'trigger', own,
    'inline-flex items-center justify-center gap-2 rounded-base border border-border px-3 py-2 text-fg data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-focus data-[disabled]:opacity-50');
  return <Dropdown.Trigger {...props} isDisabled={disabled} />;
}

function Menu({ part, side, align, sideOffset = 4, children, 'aria-label': label, ...own }: DropdownMenuContentProps & { part: 'content' | 'subContent' }) {
  const { className, style, 'data-slot': slot, ...rest } = partProps(useCompound(part === 'content' ? 'Content' : 'SubContent'), part, own,
    'min-w-32 overflow-hidden rounded-base border border-border bg-overlay p-1 text-fg shadow-overlay');
  // The engine stamps its own data-slot on the popover after the props it is
  // given, so the part marker is restored through the engine's render prop.
  return (
    <Dropdown.Popover placement={placementOf(part === 'content' ? side : side ?? 'right', align ?? 'start')} offset={sideOffset}
      className={className} style={{ ...style, zIndex: LAYER }} {...rest}
      render={(dom) => <div {...dom} data-slot={slot} />}>
      <Dropdown.Menu aria-label={label} className="outline-none">{children}</Dropdown.Menu>
    </Dropdown.Popover>
  );
}
const Content = (props: DropdownMenuContentProps) => <Menu part="content" {...props} />;

function Item({ disabled, inset, onAction, children, ...own }: DropdownMenuItemProps) {
  const props = partProps(useCompound('Item'), 'item', own, `${ITEM}${inset ? ` ${INSET}` : ''}`);
  return <Dropdown.Item {...props} isDisabled={disabled} onAction={onAction}>{children}</Dropdown.Item>;
}

function Indicator({ type }: { type: 'checkmark' | 'dot' }) {
  const props = partProps(useCompound('Indicator'), 'indicator', {}, 'absolute start-2 flex size-3.5 items-center justify-center');
  return <Dropdown.ItemIndicator {...props} type={type} />;
}

/**
 * A checkbox item is a one-item group with multiple selection, because the
 * engine keeps selection on a collection, not on an item.
 */
function CheckboxItem({ checked, defaultChecked, onCheckedChange, disabled, children, textValue, ...own }: DropdownMenuCheckboxItemProps) {
  const ctx = useCompound('CheckboxItem');
  const id = useId();
  const props = partProps(ctx, 'checkboxItem', own, `${ITEM} ${INSET}`);
  return (
    <Dropdown.Section selectionMode="multiple" aria-label={textValue ?? (typeof children === 'string' ? children : undefined)}
      selectedKeys={checked === undefined ? undefined : checked ? [id] : []}
      defaultSelectedKeys={defaultChecked ? [id] : undefined}
      onSelectionChange={(keys) => onCheckedChange?.(keys === 'all' || keys.has(id))}>
      <Dropdown.Item id={id} {...props} isDisabled={disabled} textValue={textValue}>
        <Indicator type="checkmark" />{children}
      </Dropdown.Item>
    </Dropdown.Section>
  );
}

const RadioContext = createContext(false);

function RadioGroup({ value, defaultValue, onValueChange, children, 'aria-label': label, ...own }: DropdownMenuRadioGroupProps) {
  const props = partProps(useCompound('RadioGroup'), 'radioGroup', own);
  return (
    <Dropdown.Section {...props} selectionMode="single" disallowEmptySelection aria-label={label}
      selectedKeys={value === undefined ? undefined : [value]}
      defaultSelectedKeys={defaultValue === undefined ? undefined : [defaultValue]}
      onSelectionChange={(keys) => { if (keys !== 'all') { const [next] = keys; if (next !== undefined) onValueChange?.(String(next)); } }}>
      <RadioContext value>{children}</RadioContext>
    </Dropdown.Section>
  );
}

function RadioItem({ value, disabled, children, ...own }: DropdownMenuRadioItemProps) {
  const ctx = useCompound('RadioItem');
  if (!use(RadioContext)) throw new OrphanPartError('DropdownMenu.RadioGroup', 'RadioItem');
  const props = partProps(ctx, 'radioItem', own, `${ITEM} ${INSET}`);
  return (
    <Dropdown.Item id={value} {...props} isDisabled={disabled}>
      <Indicator type="dot" />{children}
    </Dropdown.Item>
  );
}

function Label({ inset, ...own }: DropdownMenuLabelProps) {
  const props = partProps(useCompound('Label'), 'label', own, `px-2 py-1.5 text-sm font-semibold text-fg-strong${inset ? ` ${INSET}` : ''}`);
  return <Header {...props} />;
}

function Separator(own: DropdownMenuSeparatorProps) {
  return <EngineSeparator {...partProps(useCompound('Separator'), 'separator', own, '-mx-1 my-1 h-px bg-border')} />;
}

function Shortcut(own: DropdownMenuShortcutProps) {
  return <span {...partProps(useCompound('Shortcut'), 'shortcut', own, 'ms-auto text-xs tracking-widest text-fg-muted')} />;
}

function Group({ children, 'aria-label': label, ...own }: DropdownMenuGroupProps) {
  const props = partProps(useCompound('Group'), 'group', own);
  return <Dropdown.Section {...props} aria-label={label}>{children}</Dropdown.Section>;
}

/** Two children, in order: `DropdownMenu.SubTrigger` and `DropdownMenu.SubContent`. */
function Sub({ children }: DropdownMenuSubProps) {
  useCompound('Sub');
  return <Dropdown.SubmenuTrigger>{children}</Dropdown.SubmenuTrigger>;
}

function SubTrigger({ disabled, inset, children, ...own }: DropdownMenuSubTriggerProps) {
  const ctx = useCompound('SubTrigger');
  const props = partProps(ctx, 'subTrigger', own, `${ITEM}${inset ? ` ${INSET}` : ''}`);
  return (
    <Dropdown.Item {...props} isDisabled={disabled}>
      {children}
      <Dropdown.SubmenuIndicator className={ctx.unstyled ? undefined : 'ms-auto'} />
    </Dropdown.Item>
  );
}

const SubContent = (props: DropdownMenuSubContentProps) => <Menu part="subContent" {...props} />;

/**
 * Menu button: `DropdownMenu.Trigger`, `.Content`, `.Item`, `.CheckboxItem`,
 * `.RadioGroup`, `.RadioItem`, `.Label`, `.Separator`, `.Shortcut`, `.Group`,
 * `.Sub`, `.SubTrigger`, `.SubContent`.
 */
export const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Trigger, Content, Item, CheckboxItem, RadioGroup, RadioItem, Label, Separator, Shortcut, Group, Sub, SubTrigger, SubContent,
});
