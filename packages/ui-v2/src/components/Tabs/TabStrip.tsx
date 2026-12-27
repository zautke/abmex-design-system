// The strip of the folder look: the scroller around RAC's TabList, and its two scroll buttons.
import { useContext, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { TabListStateContext } from 'react-aria-components/Tabs';
import { cn } from '../../contract/contract';
import { useOverflowEdges } from '../../hooks/useOverflowEdges';
import { Button } from '../Button/Button';
import { Glyph } from '../Glyph/Glyph';

/** A vertical wheel scrolls an overflowing strip sideways; at its ends, and for sideways gestures, the page keeps the event. */
function useWheelToHorizontal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || e.ctrlKey) return;
      // deltaMode: 0 pixel, 1 line, 2 page.
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1;
      const from = el.scrollLeft;
      // Right to left, scrollLeft runs from 0 down to negative values.
      const forward = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
      el.scrollBy({ left: e.deltaY * unit * forward, behavior: 'instant' });
      if (el.scrollLeft !== from) e.preventDefault();
    };
    // React attaches wheel listeners as passive, so preventDefault needs a native one.
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [ref]);
}

/** Scrolls the strip itself, never the page (which `scrollIntoView` would), and stops short of the fade (the tab's scroll margin). */
function revealSelected(scroller: HTMLElement, behavior: ScrollBehavior) {
  const tab = scroller.querySelector('[role="tab"][aria-selected="true"]');
  if (!tab) return;
  const view = scroller.getBoundingClientRect();
  const box = tab.getBoundingClientRect();
  const margin = parseFloat(getComputedStyle(tab).scrollMarginInlineStart) || 0;
  const before = box.left - margin - view.left;
  const after = box.right + margin - view.right;
  const left = before < 0 ? before : Math.max(after, 0);
  if (left) scroller.scrollBy({ left, behavior });
}

export interface TabStripClasses {
  strip: string;
  scroller: string;
  scrollButton: string;
}

export function TabStrip({ classes, children }: { classes: TabStripClasses | undefined; children: ReactNode }) {
  const { ref, edges, node } = useOverflowEdges('x');
  const selectedKey = useContext(TabListStateContext)?.selectedKey;
  const shownKey = useRef(selectedKey);
  const overflows = edges.start || edges.end;
  useWheelToHorizontal(node);
  useEffect(() => {
    if (!node.current) return;
    // Only a change of selection glides ('auto' follows the recipe's motion-safe:scroll-smooth); the first
    // position, and the correction when the scroll buttons take their room, do not.
    revealSelected(node.current, shownKey.current === selectedKey ? 'instant' : 'auto');
    shownKey.current = selectedKey;
  }, [node, selectedKey, overflows]);

  // Pointer shortcuts only: the arrow keys already reach every tab and scroll to it, and the tab list stays
  // one tab stop. So the buttons are out of the tab order, leave the focus on the tab when pressed, and are
  // hidden from assistive technology (on the span: React Aria's Button passes no aria-hidden).
  const button = (edge: 'start' | 'end') => overflows && (
    <span aria-hidden>
      <Button
        data-slot="tabs-scroll-button"
        data-edge={edge}
        variant="ghost"
        size="sm"
        unstyled={!classes}
        excludeFromTabOrder
        preventFocusOnPress
        isDisabled={!edges[edge]}
        onPress={() => {
          const el = node.current;
          if (!el) return;
          const forward = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
          el.scrollBy({ left: (edge === 'end' ? 0.75 : -0.75) * forward * el.clientWidth });
        }}
        className={cn('abmex-Tabs-ScrollButton', classes?.scrollButton)}
      >
        <Glyph unstyled={!classes} className={classes && 'rtl:-scale-x-100'}><path d={edge === 'start' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} /></Glyph>
      </Button>
    </span>
  );

  return (
    <div data-slot="tabs-strip" className={cn('abmex-Tabs-Strip', classes?.strip)}>
      {button('start')}
      <div ref={ref} data-slot="tabs-scroller" className={cn('abmex-Tabs-Scroller', classes?.scroller)}>
        {children}
      </div>
      {button('end')}
    </div>
  );
}
