// Sidebar: a compound with no RAC counterpart, moved from the frozen @abmex/ui (v1). The root
// owns two values the consumer can control or observe, `collapsed` and `width`; it stores nothing
// (pair the props with `usePersistentState` to keep them). Item and Trigger are RAC Button and
// Link, and the Rail is a focusable separator on React Aria's useMove. `Sidebar.Content` is the
// scroll container; its `infiniteScroll` is off unless given.
import { useCallback, useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { useLocale } from 'react-aria/I18nProvider';
import { useMove } from 'react-aria/useMove';
import { Button as RACButton, type ButtonProps as RACButtonProps } from 'react-aria-components/Button';
import { Link as RACLink, type LinkProps as RACLinkProps } from 'react-aria-components/Link';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, createCompoundContext, mergeClassName, mergeSlotProps, useDefaults, type SlotPart, type StyleContract } from '../../contract/contract';

/** Sidebar's look as a recipe, one function per part (OD-1). */
export const sidebarVariants = tv({
  slots: {
    root: 'relative flex h-full min-h-0 shrink-0 flex-col border-border bg-surface text-fg data-[side=end]:border-s data-[side=start]:border-e',
    header: 'flex shrink-0 items-center gap-2 border-b border-border p-2',
    content: 'min-h-0 flex-1 overflow-y-auto p-2',
    loadMore: 'flex items-center justify-center gap-2 px-2 py-3 text-xs text-fg-muted empty:p-0',
    footer: 'shrink-0 border-t border-border p-2',
    group: 'mb-3 flex flex-col gap-0.5',
    groupLabel: 'px-2 py-1 text-xs font-medium text-fg-muted',
    item: 'group/sidebar-item flex w-full min-w-0 items-center rounded-base text-sm text-fg data-active:bg-primary-soft data-active:text-primary-soft-fg not-data-active:hover:bg-surface-2',
    itemAction: 'flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-base px-2 py-1.5 text-start outline-none focus-visible:outline-solid focus-visible:outline-focus disabled:cursor-default disabled:opacity-50',
    itemTrailing: 'me-1 ms-auto shrink-0',
    trigger: 'm-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-base text-fg-muted outline-none hover:bg-surface-2 hover:text-fg focus-visible:outline-solid focus-visible:outline-focus',
    rail: 'absolute inset-y-0 w-1 cursor-col-resize touch-none outline-none hover:bg-primary/40 focus-visible:bg-primary',
  },
  variants: {
    side: { start: { rail: 'end-0' }, end: { rail: 'start-0' } },
  },
  defaultVariants: { side: 'start' },
});

export type SidebarSide = 'start' | 'end';

export interface SidebarOwnProps extends StyleContract {
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** @default false */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Controlled width in pixels, held between `minWidth` and `maxWidth`. */
  width?: number;
  /** @default 280 */
  defaultWidth?: number;
  onWidthChange?: (width: number) => void;
  /** @default 200 */
  minWidth?: number;
  /** @default 480 */
  maxWidth?: number;
  /** Width while collapsed. At `0` nothing of the sidebar can be seen or reached. @default 64 */
  collapsedWidth?: number;
  /** Keep the items as icons while collapsed, instead of hiding the content. @default false */
  collapseToIcons?: boolean;
  /** The edge of the page the sidebar is on; the rail is on the opposite one. @default 'start' */
  side?: SidebarSide;
  /** Render a Trigger above the children. @default true */
  showTrigger?: boolean;
  /** Render a Rail. @default true */
  showRail?: boolean;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { Sidebar?: SidebarOwnProps }
}

/** What `useSidebar()` gives a component inside a Sidebar. */
export interface SidebarState {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  width: number;
  /** Held between the minimum and the maximum width. */
  setWidth: (width: number) => void;
}

interface SidebarScope extends SidebarState, StyleContract {
  minWidth: number;
  maxWidth: number;
  side: SidebarSide;
  /** Collapsed, with the items kept as icons. */
  icons: boolean;
  /** The id of `Sidebar.Content`, for `aria-controls`: its own `id`, else a generated one. */
  contentId: string;
  nameContent: (id: string | undefined) => void;
}

const [Scope, usePart] = createCompoundContext<SidebarScope>('Sidebar');

/** The state of the Sidebar around the caller. */
export function useSidebar(): SidebarState {
  const { collapsed, setCollapsed, width, setWidth } = usePart('useSidebar');
  return { collapsed, setCollapsed, width, setWidth };
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange: ((value: T) => void) | undefined) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const set = useCallback((next: T) => {
    if (Object.is(next, current)) return;
    setOwn(next);
    onChange?.(next);
  }, [current, onChange]);
  return [current, set] as const;
}

export interface SidebarProps extends HTMLAttributes<HTMLElement>, SidebarOwnProps {
  /**
   * Classes added after the identity class `abmex-Sidebar` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar'
   */
  className?: string;
  ref?: Ref<HTMLElement>;
}

function Root(input: SidebarProps) {
  const {
    unstyled, className, style, children, collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange,
    width: widthProp, defaultWidth = 280, onWidthChange, minWidth = 200, maxWidth = 480, collapsedWidth = 64,
    collapseToIcons = false, side = 'start', showTrigger = true, showRail = true, ...props
  } = useDefaults('Sidebar', input);
  const clamp = useCallback((value: number) => Math.min(Math.max(minWidth, maxWidth), Math.max(minWidth, value)), [minWidth, maxWidth]);
  const [collapsed, setCollapsed] = useControllable(collapsedProp, defaultCollapsed, onCollapsedChange);
  const [rawWidth, setRawWidth] = useControllable(widthProp, defaultWidth, onWidthChange);
  const width = clamp(rawWidth);
  const setWidth = useCallback((next: number) => setRawWidth(clamp(next)), [clamp, setRawWidth]);
  const generatedId = useId();
  const [ownId, nameContent] = useState<string>();
  const contentId = ownId ?? generatedId;
  const gone = collapsed && collapsedWidth <= 0;
  const scope = useMemo<SidebarScope>(
    () => ({ unstyled, collapsed, setCollapsed, width, setWidth, minWidth, maxWidth, side, icons: collapsed && collapseToIcons, contentId, nameContent }),
    [unstyled, collapsed, setCollapsed, width, setWidth, minWidth, maxWidth, side, collapseToIcons, contentId],
  );
  return (
    <Scope value={scope}>
      <nav
        data-slot="sidebar"
        data-side={side}
        data-collapsed={collapsed || undefined}
        aria-label="Sidebar"
        inert={gone}
        {...props}
        className={mergeClassName(className, unstyled, 'abmex-Sidebar', sidebarVariants().root())}
        style={{ width: collapsed ? Math.max(0, collapsedWidth) : width, ...(gone && { overflow: 'hidden', borderWidth: 0 }), ...style }}
      >
        {showTrigger ? <Trigger /> : null}
        {children}
        {showRail ? <Rail /> : null}
      </nav>
    </Scope>
  );
}

export interface SidebarSectionProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** A plain part: a `div` with the part's identity, look and attributes. */
function section(name: 'Header' | 'Footer' | 'Group', look: 'header' | 'footer' | 'group', role?: string) {
  function Section({ className, ...props }: SidebarSectionProps) {
    const { unstyled } = usePart(name);
    return <div data-slot={`sidebar-${look}`} role={role} {...props} className={mergeClassName(className, unstyled, `abmex-Sidebar-${name}`, sidebarVariants()[look]())} />;
  }
  Section.displayName = `Sidebar.${name}`;
  return Section;
}

/** The visible name of a Group. While the sidebar is collapsed to icons it stays for assistive technology only. */
function GroupLabel({ className, ...props }: SidebarSectionProps) {
  const { unstyled, icons } = usePart('GroupLabel');
  return <div data-slot="sidebar-group-label" {...props} className={cn(mergeClassName(className, unstyled, 'abmex-Sidebar-GroupLabel', sidebarVariants().groupLabel()), icons && 'sr-only')} />;
}

/** One request for the next page. */
export interface SidebarLoadMoreRequest {
  /** How many items the page should hold. */
  pageSize: number;
}

export interface SidebarInfiniteScroll {
  /** Whether there is another page. Loading goes on, page by page, until this is false. */
  hasMore: boolean;
  /**
   * Loads the next page. Return a promise, or report the request through `isLoading`: the next
   * page is asked for only after this one has settled. A rejected promise stops the loading and
   * shows the retry.
   */
  onLoadMore: (request: SidebarLoadMoreRequest) => void | Promise<unknown>;
  /** How many items one page holds; passed on to `onLoadMore`. @default 50 */
  pageSize?: number;
  /** The caller's own loading state, when `onLoadMore` returns no promise. @default false */
  isLoading?: boolean;
  /** The last page failed: loading stops until the retry is pressed. @default false */
  isError?: boolean;
  /** How far from the end loading starts, as a share of the visible height (1 = one full height). @default 1 */
  scrollOffset?: number;
  /** @default 'Loading more…' */
  loadingLabel?: ReactNode;
  /** @default 'Could not load more.' */
  errorLabel?: ReactNode;
  /** @default 'Retry' */
  retryLabel?: ReactNode;
}

export interface SidebarContentProps extends SidebarSectionProps {
  /** Load further pages as the end of the content comes near. Without it, the content is a plain scroll container. */
  infiniteScroll?: SidebarInfiniteScroll;
  /** The internally rendered part (OD-2): the row at the end that carries the loading and error text. */
  slotProps?: { loadMore?: HTMLAttributes<HTMLElement> & SlotPart };
}

/** The scroll container. Hidden while the sidebar is collapsed, unless it collapses to icons. */
function Content({ id, className, children, infiniteScroll, slotProps, ...props }: SidebarContentProps) {
  const { unstyled, collapsed, icons, contentId, nameContent } = usePart('Content');
  useEffect(() => {
    nameContent(id);
    return () => nameContent(undefined);
  }, [id, nameContent]);
  return (
    <div
      data-slot="sidebar-content"
      id={id ?? contentId}
      hidden={collapsed && !icons}
      {...props}
      className={cn(mergeClassName(className, unstyled, 'abmex-Sidebar-Content', sidebarVariants().content()), collapsed && !icons && 'hidden')}
    >
      {children}
      {infiniteScroll ? <LoadMore {...infiniteScroll} content={children} unstyled={unstyled} slot={slotProps?.loadMore} /> : null}
    </div>
  );
}

function LoadMore({
  hasMore, onLoadMore, pageSize = 50, isLoading = false, isError = false, scrollOffset = 1,
  loadingLabel = 'Loading more…', errorLabel = 'Could not load more.', retryLabel = 'Retry', content, unstyled, slot,
}: SidebarInfiniteScroll & StyleContract & { content: ReactNode; slot?: HTMLAttributes<HTMLElement> & SlotPart }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const [rejected, setRejected] = useState(false);
  const loading = isLoading || pending;
  const failed = !loading && (isError || rejected);

  const load = () => {
    setRejected(false);
    const result = onLoadMore({ pageSize });
    if (!result) return;
    setPending(true);
    result.then(() => setPending(false), () => { setRejected(true); setPending(false); });
  };
  const latest = useRef(load);
  useEffect(() => { latest.current = load; });

  // A new observer after every page, or change of content, reports the sentinel again, so pages
  // that do not fill the view are followed by the next one, until there is no more. `content`
  // covers a page that arrives in the same render as its loading state.
  useEffect(() => {
    const end = sentinel.current;
    if (!end || !hasMore || loading || failed) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      latest.current();
    }, { root: end.parentElement, rootMargin: `0% 0% ${scrollOffset * 100}% 0%` });
    observer.observe(end);
    return () => observer.disconnect();
  }, [hasMore, loading, failed, scrollOffset, content]);

  const row = mergeSlotProps({ 'data-slot': 'sidebar-load-more', className: cn('abmex-Sidebar-LoadMore', !unstyled && sidebarVariants().loadMore()) } as SlotPart, slot, undefined);
  return (
    <>
      <div ref={sentinel} aria-hidden style={{ height: 1 }} />
      <div role="status" {...row}>
        {loading && hasMore ? loadingLabel : null}
        {failed ? <>{errorLabel} <RACButton className={cn(!unstyled && 'cursor-pointer rounded-base px-1 font-medium text-fg underline outline-none focus-visible:outline-solid focus-visible:outline-focus')} onPress={load}>{retryLabel}</RACButton></> : null}
      </div>
    </>
  );
}

interface SidebarItemOwnProps {
  /** The item's text, and its name. */
  label?: ReactNode;
  /** A second, quieter line. */
  description?: ReactNode;
  icon?: ReactNode;
  /** The current page or selection: `aria-current="page"`. @default false */
  active?: boolean;
  /** A separate control at the end of the row, for example a menu or remove button. Not shown while collapsed to icons. */
  trailing?: ReactNode;
  /** Replaces icon, label and description. */
  children?: ReactNode;
  /** Classes of the row; the control inside it is `itemAction` in `slotProps`. */
  className?: string;
  slotProps?: { action?: SlotPart; trailing?: HTMLAttributes<HTMLElement> & SlotPart };
}
export type SidebarItemProps = SidebarItemOwnProps & Omit<RACButtonProps & RACLinkProps, keyof SidebarItemOwnProps | 'ref' | 'render' | 'style'>;

/** One row: a link with `href`, else a button. */
function Item({ label, description, icon, active = false, trailing, children, className, slotProps, ...props }: SidebarItemProps) {
  const { unstyled, icons } = usePart('Item');
  const styles = sidebarVariants();
  const Action = (props.href ? RACLink : RACButton) as typeof RACButton;
  const action = mergeSlotProps({ 'data-slot': 'sidebar-item-action', className: cn('abmex-Sidebar-ItemAction', !unstyled && styles.itemAction(), !unstyled && icons && 'justify-center') } as SlotPart, slotProps?.action, undefined);
  const end = mergeSlotProps({ 'data-slot': 'sidebar-item-trailing', className: cn('abmex-Sidebar-ItemTrailing', !unstyled && styles.itemTrailing()) } as SlotPart, slotProps?.trailing, undefined);
  return (
    <div data-slot="sidebar-item" data-active={active || undefined} className={mergeClassName(className, unstyled, 'abmex-Sidebar-Item', styles.item())}>
      <Action aria-current={active ? 'page' : undefined} {...(props as RACButtonProps)} {...action}>
        {children ?? (
          <>
            {icon != null ? <span aria-hidden className="inline-flex shrink-0">{icon}</span> : null}
            <span className={icons ? 'sr-only' : 'min-w-0 flex-1'}>
              <span className={cn(!unstyled && 'block truncate')}>{label}</span>
              {description != null ? <span className={cn(!unstyled && 'block truncate text-xs text-fg-muted')}>{description}</span> : null}
            </span>
          </>
        )}
      </Action>
      {trailing != null && !icons ? <span {...end}>{trailing}</span> : null}
    </div>
  );
}

export interface SidebarTriggerProps extends RACButtonProps {
  ref?: Ref<HTMLButtonElement>;
}

/** Collapses and expands the sidebar. */
function Trigger({ className, children, ...props }: SidebarTriggerProps) {
  const { unstyled, collapsed, setCollapsed, side, contentId } = usePart('Trigger');
  // The chevron points the way the sidebar will move: to its own edge to collapse, away from it to expand.
  const toStart = collapsed === (side === 'end');
  return (
    <RACButton
      data-slot="sidebar-trigger"
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-expanded={!collapsed}
      aria-controls={contentId}
      {...mergeProps(props, { onPress: () => setCollapsed(!collapsed) })}
      className={composeClassName(className, unstyled, 'abmex-Sidebar-Trigger', () => cn(sidebarVariants().trigger(), collapsed && 'self-center'))}
    >
      {children ?? (
        <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" className="rtl:-scale-x-100">
          <path d={toStart ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'} />
        </svg>
      )}
    </RACButton>
  );
}

export interface SidebarRailProps extends HTMLAttributes<HTMLDivElement> {
  /** Pixels per arrow key press; five times as many with Shift. @default 10 */
  step?: number;
  ref?: Ref<HTMLDivElement>;
}

/** The resize handle: drag it, or focus it and use the arrow keys, Home and End. Not rendered while collapsed. */
function Rail({ className, step = 10, ...props }: SidebarRailProps) {
  const { unstyled, collapsed, width, setWidth, minWidth, maxWidth, side, contentId } = usePart('Rail');
  const { direction } = useLocale();
  const outward = (side === 'start') === (direction === 'ltr') ? 1 : -1;
  const dragged = useRef(width);
  const { moveProps } = useMove({
    onMoveStart: () => { dragged.current = width; },
    onMove: ({ deltaX, pointerType, shiftKey }) => {
      dragged.current += deltaX * outward * (pointerType === 'keyboard' ? step * (shiftKey ? 5 : 1) : 1);
      setWidth(dragged.current);
    },
  });
  const toLimit = {
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault();
      setWidth(event.key === 'Home' ? minWidth : maxWidth);
    },
  };
  if (collapsed) return null;
  return (
    <div
      data-slot="sidebar-rail"
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label="Sidebar width"
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={width}
      aria-controls={contentId}
      {...mergeProps(moveProps, toLimit, props)}
      className={mergeClassName(className, unstyled, 'abmex-Sidebar-Rail', sidebarVariants({ side }).rail())}
    />
  );
}

/** `Sidebar` (root) with `.Header`, `.Content`, `.Footer`, `.Group`, `.GroupLabel`, `.Item`, `.Trigger`, `.Rail`. */
export const Sidebar = Object.assign(Root, {
  Header: section('Header', 'header'),
  Content,
  Footer: section('Footer', 'footer'),
  Group: section('Group', 'group', 'group'),
  GroupLabel,
  Item,
  Trigger,
  Rail,
});
