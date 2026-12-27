import { useCallback, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type FocusEvent, type Key, type RefCallback } from 'react';
import { RowSizes } from './rowSizes';

/** How close to the end the list must be to stay there while it grows, in CSS pixels (a scroll metric, not a style). */
const AT_END = 40;
/** The viewport height assumed before the list has been laid out: on the server and in the first render. */
const FIRST_VIEW = 800;

export interface WindowedRowsOptions {
  /** One key per row, in order. A row keeps its key when others are added before or after it. */
  keys: readonly Key[];
  /** The height of a row that has not been measured yet, in CSS pixels. The nearer the truth, the steadier the scrollbar. */
  estimateSize: number | ((index: number) => number);
  /** How much to mount beyond each edge of the viewport, in CSS pixels. @default 800 */
  overscan?: number;
}

/** What to render, in order: a row, or the empty space of the rows that are not mounted. */
export type WindowedItem = { type: 'row'; key: Key; index: number } | { type: 'space'; key: string; size: number };

export interface WindowedRows<T extends HTMLElement> {
  /** Spread on the scrolling element, whose children are the items and nothing else. */
  scrollerProps: { ref: RefCallback<T>; onScroll: () => void; onFocus: (event: FocusEvent<T>) => void; onBlur: (event: FocusEvent<T>) => void; style: CSSProperties };
  items: WindowedItem[];
  /** Whether the list is at its end, and so follows it. */
  atEnd: boolean;
  /** Go to the end and follow it. */
  scrollToEnd: () => void;
}

interface Place {
  /** The scroll position last read or written here; another value means the reader has moved. */
  top: number;
  view: number;
  padStart: number;
  gap: number;
  /** While true the list keeps its distance from the end, `endGap`; otherwise the anchor row keeps its distance from the top. */
  following: boolean;
  endGap: number;
  anchor: { key: Key; distance: number } | null;
  focused: Key | null;
  laidOut: boolean;
}

const newPlace = (): Place => ({ top: 0, view: FIRST_VIEW, padStart: 0, gap: 0, following: true, endGap: 0, anchor: null, focused: null, laidOut: false });

/**
 * Mounts only the rows near the viewport of a scrolling list. Rows may have any height; each is measured when it mounts.
 *
 * The list opens at its end and follows it: while the reader is within 40 CSS pixels of the end, it stays there as the last row
 * grows or rows are added. Anywhere else, the first visible row holds its place when rows above it change height or are
 * added. Both happen before paint. A move by the reader always wins. A new list (no key in common) opens at its end.
 *
 * React Aria's Virtualizer does this for its collection components only, whose roles (listbox, grid) are wrong for a log
 * or a list of text. The scrolling element's direct children must be the items, one element each, laid out as a block or
 * a flex column; its padding and row gap are read from its style.
 */
export function useWindowedRows<T extends HTMLElement = HTMLElement>({ keys: input, estimateSize, overscan = 800 }: WindowedRowsOptions): WindowedRows<T> {
  const scroller = useRef<T | null>(null);
  const place = useRef<Place>(null);
  place.current ??= newPlace();
  const measured = useRef(new Map<Key, number>());
  const mounted = useRef<{ from: number; to: number; items: WindowedItem[] }>({ from: 0, to: -1, items: [] });
  const [, render] = useReducer((n: number) => n + 1, 0);
  const [atEnd, setAtEnd] = useState(true);

  // Callers build the keys on every render; only a different list rebuilds the sizes.
  const previous = useRef<readonly Key[]>(input);
  const same = previous.current.length === input.length && previous.current.every((key, i) => key === input[i]);
  const keys = same ? previous.current : input;
  const sizes = useMemo(() => {
    const known = measured.current;
    const next = new RowSizes(keys, (key, i) => known.get(key) ?? (typeof estimateSize === 'number' ? estimateSize : estimateSize(i)));
    const before = previous.current;
    const at = place.current!;
    next.gap = at.gap;
    if (before !== keys && before.length) {
      const survivor = (from: number) => { for (let i = from; i < before.length; i += 1) if (next.index.has(before[i]!)) return before[i]!; };
      if (survivor(0) === undefined) {
        known.clear();
        place.current = { ...newPlace(), view: at.view, padStart: at.padStart, gap: at.gap, laidOut: at.laidOut };
      } else if (at.anchor && !next.index.has(at.anchor.key)) {
        // The anchor row is gone: the next one that is left takes its place.
        const key = survivor(before.indexOf(at.anchor.key)) ?? next.keys.at(-1)!;
        at.anchor = { key, distance: at.anchor.distance };
      }
      // Heights of rows that left the list are dropped once they outnumber the list.
      if (known.size > 2 * keys.length + 100) for (const key of known.keys()) if (!next.index.has(key)) known.delete(key);
    }
    previous.current = keys;
    return next;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- an estimate only fills in for rows not measured yet
  }, [keys]);

  /** The rows within `margin` of the viewport, from where the list is about to be. */
  const range = (margin: number) => {
    const at = place.current!;
    const anchorRow = at.anchor && sizes.index.get(at.anchor.key);
    const top = at.following ? sizes.total - at.view - at.endGap : anchorRow != null ? sizes.offset(anchorRow) - at.anchor!.distance : at.top - at.padStart;
    return { from: sizes.at(top - margin), to: sizes.count ? sizes.at(top + at.view + margin) : -1 };
  };

  const { from, to } = range(overscan);
  const items: WindowedItem[] = [];
  let next = 0;
  const add = (first: number, last: number) => {
    if (last < first) return;
    // The list's own gap follows the space as it follows a row, so the space leaves out one.
    if (first > next) items.push({ type: 'space', key: `space-${next ? first : 'start'}`, size: sizes.offset(first) - sizes.offset(next) - sizes.gap });
    for (let index = first; index <= last; index += 1) items.push({ type: 'row', key: sizes.keys[index]!, index });
    next = last + 1;
  };
  // The focused row stays mounted wherever it is: unmounting it would drop the reader's focus.
  const focusedRow = place.current.focused === null ? undefined : sizes.index.get(place.current.focused);
  if (focusedRow !== undefined && focusedRow < from) add(focusedRow, focusedRow);
  add(from, to);
  if (focusedRow !== undefined && focusedRow > to) add(focusedRow, focusedRow);
  if (next < sizes.count) items.push({ type: 'space', key: 'space-end', size: sizes.offset(sizes.count) - sizes.offset(next) - sizes.gap });

  const cover = () => {
    // Half the margin is the slack that keeps small moves from rendering.
    const wanted = range(overscan / 2);
    if (wanted.from < mounted.current.from || wanted.to > mounted.current.to) render();
  };

  /** Takes the list's position as the reader left it. */
  const read = (el: T) => {
    const at = place.current!;
    const end = el.scrollHeight - el.clientHeight;
    at.top = el.scrollTop;
    at.endGap = Math.max(end - at.top, 0);
    at.following = at.endGap <= AT_END;
    const edge = el.getBoundingClientRect().top + el.clientTop;
    at.anchor = null;
    for (const [i, item] of mounted.current.items.entries()) {
      if (item.type === 'space') continue;
      const box = el.children[i]?.getBoundingClientRect();
      if (!box || box.bottom <= edge) continue;
      // Below the viewport: the reader has jumped to where nothing is mounted yet.
      if (box.top < edge + at.view) at.anchor = { key: item.key, distance: box.top - edge };
      break;
    }
    if (!at.anchor && sizes.count) {
      const row = sizes.at(at.top - at.padStart);
      at.anchor = { key: sizes.keys[row]!, distance: sizes.offset(row) + at.padStart - at.top };
    }
    setAtEnd(at.following);
  };

  /** Measures what is mounted, then puts the list back where it was. Runs after layout and before paint. */
  const settle = () => {
    const el = scroller.current;
    const at = place.current!;
    if (!el) return;
    // Hidden (`display: none`): every height reads 0. Keep what is known.
    if (!el.getClientRects().length) { at.laidOut = false; return; }
    const style = getComputedStyle(el);
    at.padStart = parseFloat(style.paddingTop) || 0;
    at.view = el.clientHeight;
    const gap = parseFloat(style.rowGap) || 0;
    // The spaces were drawn with the old gap.
    if (gap !== at.gap) render();
    at.gap = gap;
    sizes.gap = gap;
    let anchorBox: DOMRect | undefined;
    for (const [i, item] of mounted.current.items.entries()) {
      const box = item.type === 'row' ? el.children[i]?.getBoundingClientRect() : undefined;
      if (!box || item.type === 'space') continue;
      sizes.set(item.index, box.height);
      measured.current.set(item.key, box.height);
      if (item.key === at.anchor?.key) anchorBox = box;
    }
    const end = el.scrollHeight - el.clientHeight;
    // The position changed and nobody here changed it: the reader moved, and the scroll event is still to come. The
    // browser also moves a list that got shorter; that lands exactly on the end.
    if (at.laidOut && Math.abs(el.scrollTop - at.top) > 1 && !(at.following && el.scrollTop >= end - 1)) read(el);
    else if (at.following) el.scrollTop = end - at.endGap;
    else if (anchorBox) {
      const drift = anchorBox.top - el.getBoundingClientRect().top - el.clientTop - at.anchor!.distance;
      if (Math.abs(drift) > 0.5) el.scrollTop += drift;
    } else if (at.anchor && sizes.index.has(at.anchor.key)) el.scrollTop = sizes.offset(sizes.index.get(at.anchor.key)!) + at.padStart - at.anchor.distance;
    at.laidOut = true;
    at.top = el.scrollTop;
    cover();
  };

  const latest = useRef({ settle, read, cover });
  const observer = useRef<ResizeObserver | null>(null);
  const observed = useRef(new Set<Element>());

  useLayoutEffect(() => {
    latest.current = { settle, read, cover };
    mounted.current = { from, to, items };
    const el = scroller.current;
    const watch = observer.current;
    if (el && watch) {
      const rows = new Set<Element>();
      items.forEach((item, i) => { if (item.type === 'row' && el.children[i]) rows.add(el.children[i]); });
      for (const row of observed.current) if (!rows.has(row)) watch.unobserve(row);
      for (const row of rows) if (!observed.current.has(row)) watch.observe(row);
      observed.current = rows;
    }
    settle();
  });

  const ref: RefCallback<T> = useCallback((el: T | null) => {
    scroller.current = el;
    if (!el || typeof ResizeObserver === 'undefined') return;
    // Runs between layout and paint, for a row that grew or a list that was resized or shown again.
    const watch = new ResizeObserver(() => latest.current.settle());
    observer.current = watch;
    watch.observe(el);
    return () => {
      watch.disconnect();
      observer.current = null;
      observed.current = new Set();
      scroller.current = null;
    };
  }, []);

  const onScroll = useCallback(() => {
    const el = scroller.current;
    // Our own corrections raise this event too; they are already known.
    if (!el || !el.getClientRects().length || Math.abs(el.scrollTop - place.current!.top) <= 1) return;
    latest.current.read(el);
    latest.current.cover();
  }, []);
  const onFocus = useCallback((event: FocusEvent<T>) => {
    const row = [...event.currentTarget.children].findIndex((child) => child.contains(event.target));
    const item = mounted.current.items[row];
    place.current!.focused = item?.type === 'row' ? item.key : null;
  }, []);
  const onBlur = useCallback((event: FocusEvent<T>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) place.current!.focused = null;
  }, []);

  const scrollToEnd = useCallback(() => {
    Object.assign(place.current!, { following: true, endGap: 0 });
    // The layout effect of this render takes the list to its end; what the reader did before no longer counts.
    if (scroller.current) place.current!.top = scroller.current.scrollTop;
    setAtEnd(true);
    render();
  }, []);

  return {
    // The browser's own anchoring would correct the same shift a second time, and a scrollbar that comes and goes would
    // change every row's width.
    scrollerProps: useMemo(() => ({ ref, onScroll, onFocus, onBlur, style: { overflowAnchor: 'none', scrollbarGutter: 'stable' } }), [ref, onScroll, onFocus, onBlur]),
    items,
    atEnd,
    scrollToEnd,
  };
}
