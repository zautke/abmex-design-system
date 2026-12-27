// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { Tabs, type TabsProps } from './index';
import manifest from './Tabs.manifest.json';

afterEach(cleanup);

const Fixture = (props: TabsProps) => (
  <Tabs {...props}>
    <Tabs.List aria-label="Sections">
      <Tabs.Tab id="a">Alpha</Tabs.Tab>
      <Tabs.Tab id="b">Beta</Tabs.Tab>
      <Tabs.Tab id="c" isDisabled>Gamma</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panels>
      <Tabs.Panel id="a">Alpha panel</Tabs.Panel>
      <Tabs.Panel id="b">Beta panel</Tabs.Panel>
      <Tabs.Panel id="c">Gamma panel</Tabs.Panel>
    </Tabs.Panels>
  </Tabs>
);

describe('Tabs (compound on RAC Tabs)', () => {
  it('exports the compound and its recipe (CF-05)', () => {
    // RAC's contexts for the folder are re-exported beside the compound (OD-4); they are not parts.
    expect(Object.keys(entry).filter((name) => !name.endsWith('Context')).sort()).toEqual(['Tabs', 'tabsVariants']);
  });

  it('renders every part with no provider, with RAC roles and the tab/panel pairing (CF-02, CF-27)', () => {
    const { container } = render(<Fixture />);
    // The strip, its scroller and buttons, and the label belong to the folder look.
    expect(expectAnatomy(container, manifest)).toEqual(new Set(['tabs', 'tabs-list', 'tabs-tab', 'tabs-panels', 'tabs-panel']));
    const tab = screen.getByRole('tab', { name: 'Alpha' });
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tab.id);
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeTruthy();
  });

  it('keyboard: Tab enters the list, arrows move and select, disabled tab is skipped, Tab moves to the panel', async () => {
    const user = userEvent.setup();
    render(<Fixture />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Alpha' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Beta' }).getAttribute('aria-selected')).toBe('true');
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Alpha' }));
    await user.keyboard('{ArrowLeft}');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('tabpanel'));
  });

  it('controlled selection reports through RAC and vetoes by not applying (CF-13 as amended)', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Fixture selectedKey="a" onSelectionChange={onSelectionChange} />);
    await user.click(screen.getByRole('tab', { name: 'Beta' }));
    expect(onSelectionChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('tab', { name: 'Alpha' }).getAttribute('aria-selected')).toBe('true');
  });

  it('unstyled reaches every part; refs reach root and tab', () => {
    const root = createRef<HTMLDivElement>();
    const tab = createRef<HTMLDivElement>();
    const { container } = render(
      <Tabs unstyled ref={root}>
        <Tabs.List aria-label="S"><Tabs.Tab id="a" ref={tab}>A</Tabs.Tab></Tabs.List>
        <Tabs.Panel id="a">A</Tabs.Panel>
      </Tabs>,
    );
    for (const el of container.querySelectorAll('[data-slot]')) expect([...el.classList].every((c) => c.startsWith('abmex-'))).toBe(true);
    expect(root.current?.getAttribute('data-slot')).toBe('tabs');
    expect(tab.current?.getAttribute('role')).toBe('tab');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tabs.List aria-label="x"><Tabs.Tab id="a">A</Tabs.Tab></Tabs.List>)).toThrow(OrphanPartError);
    cleanup();
    expect(() => render(<Tabs.Panel id="a">A</Tabs.Panel>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});

describe('Tabs variant="folder"', () => {
  /** jsdom lays nothing out: give the scroller a width, and record how it is asked to scroll. */
  function layout({ view, content }: { view: number; content: number }) {
    const scrollBy = vi.fn(function (this: HTMLElement, options: ScrollToOptions) {
      this.scrollLeft = Math.max(0, Math.min(content - view, this.scrollLeft + options.left!));
      this.dispatchEvent(new Event('scroll'));
    });
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(view);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(content);
    Object.defineProperty(HTMLElement.prototype, 'scrollBy', { configurable: true, value: scrollBy });
    return scrollBy;
  }
  afterEach(() => {
    vi.restoreAllMocks();
    delete (HTMLElement.prototype as Partial<HTMLElement>).scrollBy;
  });
  const slot = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="tabs-${name}"]`)];

  it('is opt-in: plain draws no strip and keeps its classes', () => {
    render(<Fixture />);
    expect(slot('strip')).toHaveLength(0);
    expect(slot('label')).toHaveLength(0);
    expect(new Set(screen.getByRole('tab', { name: 'Alpha' }).classList)).toEqual(new Set([
      'abmex-Tabs-Tab', 'inline-flex', 'h-8', 'items-center', 'px-3', 'text-sm', 'text-fg-muted', 'cursor-default', 'rounded-base', 'select-none',
      'transition-colors', 'duration-fast', 'hover:text-fg', 'selected:text-fg', 'selected:bg-surface-2', 'disabled:opacity-disabled',
    ]));
    expect(new Set(screen.getByRole('tabpanel').classList)).toEqual(new Set(['abmex-Tabs-Panel', 'text-fg']));
  });

  it('renders every part, with the same roles, names and pairing', () => {
    layout({ view: 100, content: 300 });
    const { container } = render(<Fixture variant="folder" />);
    expectAnatomy(container, manifest, { all: true });
    const tab = screen.getByRole('tab', { name: 'Alpha' });
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tab.id);
    expect(slot('scroller')[0]!.contains(screen.getByRole('tablist', { name: 'Sections' }))).toBe(true);
  });

  it('text gets a label that can end in an ellipsis; other content is left alone', () => {
    render(
      <Tabs variant="folder">
        <Tabs.List aria-label="S">
          <Tabs.Tab id="a">Logs {3}</Tabs.Tab>
          <Tabs.Tab id="b"><b>Bold</b></Tabs.Tab>
          <Tabs.Tab id="c">{({ isSelected }) => (isSelected ? 'on' : 'off')}</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="a">A</Tabs.Panel><Tabs.Panel id="b">B</Tabs.Panel><Tabs.Panel id="c">C</Tabs.Panel>
      </Tabs>,
    );
    expect(slot('label').map((el) => el.title)).toEqual(['Logs 3', 'off']);
    expect(screen.getByRole('tab', { name: 'Logs 3' }).classList).toContain('max-w-60');
    expect(screen.getByRole('tab', { name: 'Bold' }).firstElementChild!.tagName).toBe('B');
  });

  it('density sets the height and never the text size', () => {
    for (const [density, height] of [['compact', 'h-8'], ['comfortable', 'h-9']] as const) for (const variant of ['plain', 'folder'] as const) {
      render(<Fixture variant={variant} density={density} />);
      const { classList } = screen.getByRole('tab', { name: 'Alpha' });
      expect(classList).toContain(height);
      expect(classList).toContain('text-sm');
      cleanup();
    }
  });

  it('a kept panel stays mounted and is hidden by its own state, not by an inert ancestor', () => {
    render(
      <Tabs variant="folder" selectedKey="b">
        <Tabs.List aria-label="S"><Tabs.Tab id="a">A</Tabs.Tab><Tabs.Tab id="b">B</Tabs.Tab></Tabs.List>
        <Tabs.Panels><Tabs.Panel id="a" shouldForceMount>kept</Tabs.Panel><Tabs.Panel id="b">B</Tabs.Panel></Tabs.Panels>
      </Tabs>,
    );
    const kept = screen.getByText('kept');
    expect(kept.hasAttribute('data-inert')).toBe(true);
    expect(kept.classList).toContain('data-inert:hidden');
    expect(kept.classList).not.toContain('inert:hidden');
  });

  it('scroll buttons appear only on overflow, scroll the strip, and are neither tab stops nor announced', async () => {
    const user = userEvent.setup();
    render(<Fixture variant="folder" />);
    expect(slot('scroll-button')).toHaveLength(0);
    cleanup();

    const scrollBy = layout({ view: 100, content: 170 });
    render(<Fixture variant="folder" />);
    const [start, end] = slot('scroll-button') as HTMLButtonElement[];
    expect([start!.disabled, end!.disabled]).toEqual([true, false]);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    await user.tab();
    const tab = screen.getByRole('tab', { name: 'Alpha' });
    expect(document.activeElement).toBe(tab);
    await user.click(end!);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 75 });
    expect([start!.disabled, end!.disabled]).toEqual([false, true]);
    expect(document.activeElement).toBe(tab);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('tabpanel'));
  });

  it('a vertical wheel scrolls the strip, and is left to the page at the end of it', () => {
    layout({ view: 100, content: 170 });
    render(<Fixture variant="folder" />);
    const wheel = (init: WheelEventInit) => {
      const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init });
      slot('scroller')[0]!.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel({ deltaY: 70 })).toBe(true);
    expect(slot('scroller')[0]!.scrollLeft).toBe(70);
    expect(wheel({ deltaY: 70 })).toBe(false);
    expect(wheel({ deltaX: -40, deltaY: 10 })).toBe(false);
  });

  it('the selected tab is scrolled into view: at once when it mounts, then by a glide', () => {
    const scrollBy = layout({ view: 100, content: 300 });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const at = this.dataset.slot === 'tabs-scroller' ? [0, 100] : this.textContent === 'Beta' ? [100, 200] : [0, 100];
      return { left: at[0], right: at[1] } as DOMRect;
    });
    const { rerender } = render(<Fixture variant="folder" selectedKey="b" />);
    expect(scrollBy.mock.calls[0]).toEqual([{ left: 100, behavior: 'instant' }]);
    rerender(<Fixture variant="folder" selectedKey="a" />);
    scrollBy.mockClear();
    rerender(<Fixture variant="folder" selectedKey="b" />);
    expect(scrollBy.mock.calls).toEqual([[{ left: 100, behavior: 'auto' }]]);
  });

  it('is a horizontal look: a vertical list is drawn plain', () => {
    render(<Fixture variant="folder" orientation="vertical" />);
    expect(slot('strip')).toHaveLength(0);
    expect(screen.getByRole('tab', { name: 'Alpha' }).classList).toContain('px-3');
  });

  it('unstyled reaches the folder parts', () => {
    layout({ view: 100, content: 300 });
    const { container } = render(<Fixture variant="folder" unstyled />);
    for (const el of container.querySelectorAll('[data-slot]')) expect([...el.classList].every((c) => c.startsWith('abmex-')), el.className).toBe(true);
  });

  it('nests: a folder inside a folder panel builds its own tabs', () => {
    render(
      <Tabs variant="folder">
        <Tabs.List aria-label="Outer"><Tabs.Tab id="o">Outer tab</Tabs.Tab></Tabs.List>
        <Tabs.Panel id="o"><Fixture variant="folder" /></Tabs.Panel>
      </Tabs>,
    );
    expect(screen.getAllByRole('tab').map((el) => el.textContent)).toEqual(['Outer tab', 'Alpha', 'Beta', 'Gamma']);
  });
});
