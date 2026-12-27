// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { OrphanPartError } from '../../contract/contract';
import * as entry from './index';
import { Sidebar, useSidebar, type SidebarInfiniteScroll } from './index';
import manifest from './Sidebar.manifest.json';

/** Observers created so far; `reachEnd` reports the sentinel of the live one as in view. */
class FakeObserver {
  static live: FakeObserver[] = [];
  static created = 0;
  constructor(readonly callback: (entries: { isIntersecting: boolean }[]) => void, readonly options: IntersectionObserverInit) {
    FakeObserver.live.push(this);
    FakeObserver.created++;
  }
  observe() {}
  unobserve() {}
  disconnect() { FakeObserver.live = FakeObserver.live.filter((observer) => observer !== this); }
}
const reachEnd = () => act(async () => { FakeObserver.live.at(-1)?.callback([{ isIntersecting: true }]); });

beforeEach(() => {
  FakeObserver.live = [];
  FakeObserver.created = 0;
  vi.stubGlobal('IntersectionObserver', FakeObserver);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const paged = (infiniteScroll?: SidebarInfiniteScroll) => (
  <Sidebar><Sidebar.Content infiniteScroll={infiniteScroll}><Sidebar.Item label="One" /></Sidebar.Content></Sidebar>
);

describe('Sidebar', () => {
  it('exports the component, its recipe and its hook', () => {
    expect(Object.keys(entry).sort()).toEqual(['Sidebar', 'sidebarVariants', 'useSidebar']);
  });

  it('renders every part with its identity (CF-02, OD-6)', () => {
    const { container } = render(
      <Sidebar>
        <Sidebar.Header>Head</Sidebar.Header>
        <Sidebar.Content infiniteScroll={{ hasMore: true, onLoadMore: () => {} }}>
          <Sidebar.Group aria-label="Library"><Sidebar.GroupLabel>Library</Sidebar.GroupLabel><Sidebar.Item label="One" trailing={<button>x</button>} /></Sidebar.Group>
        </Sidebar.Content>
        <Sidebar.Footer>Foot</Sidebar.Footer>
      </Sidebar>,
    );
    expectAnatomy(container, manifest, { all: true });
  });

  it('unstyled keeps only the identity and the consumer classes', () => {
    const { container } = render(<Sidebar unstyled className="mine"><Sidebar.Header className="top">Head</Sidebar.Header></Sidebar>);
    expect(container.querySelector('nav')!.className).toBe('abmex-Sidebar mine');
    expect(container.querySelector('[data-slot="sidebar-header"]')!.className).toBe('abmex-Sidebar-Header top');
  });

  it('a part, or the hook, outside the root throws the named error (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Reader = () => <>{useSidebar().width}</>;
    expect(() => render(<Sidebar.Item label="One" />)).toThrow(OrphanPartError);
    expect(() => render(<Reader />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });

  it('the trigger and the rail control the content under its own id, and under the generated one without it', () => {
    const content = (id?: string) => <Sidebar><Sidebar.Content id={id}>Body</Sidebar.Content></Sidebar>;
    const { rerender } = render(content('library'));
    const controlled = () => [screen.getByRole('button'), screen.getByRole('separator')].map((part) => part.getAttribute('aria-controls'));
    expect(screen.getByText('Body').id).toBe('library');
    expect(controlled()).toEqual(['library', 'library']);
    rerender(content());
    const generated = screen.getByText('Body').id;
    expect(generated).toBeTruthy();
    expect(generated).not.toBe('library');
    expect(controlled()).toEqual([generated, generated]);
  });

  it('collapses and expands, uncontrolled and controlled', async () => {
    const onCollapsedChange = vi.fn();
    const { rerender } = render(<Sidebar onCollapsedChange={onCollapsedChange}><Sidebar.Content>Body</Sidebar.Content></Sidebar>);
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText('Body').hidden).toBe(true);
    expect(screen.queryByRole('separator')).toBeNull();

    rerender(<Sidebar key="controlled" collapsed={false} onCollapsedChange={onCollapsedChange}><Sidebar.Content>Body</Sidebar.Content></Sidebar>);
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(onCollapsedChange).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'Collapse sidebar' }).getAttribute('aria-expanded')).toBe('true');
  });

  it('collapsed to icons keeps the names; collapsed to nothing is inert', () => {
    const { container, rerender } = render(<Sidebar collapsed collapseToIcons><Sidebar.Content><Sidebar.Item label="Projects" icon="P" /></Sidebar.Content></Sidebar>);
    expect(screen.getByRole('button', { name: 'Projects' })).toBeTruthy();
    rerender(<Sidebar collapsed collapsedWidth={0}><Sidebar.Content><Sidebar.Item label="Projects" /></Sidebar.Content></Sidebar>);
    expect(container.querySelector('nav')!.hasAttribute('inert')).toBe(true);
    expect(container.querySelector('nav')!.style.width).toBe('0px');
  });

  it('the rail resizes by keyboard within the limits, mirrored on the end side', async () => {
    const onWidthChange = vi.fn();
    const { rerender } = render(<Sidebar onWidthChange={onWidthChange} defaultWidth={300} />);
    act(() => screen.getByRole('separator').focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(onWidthChange).toHaveBeenLastCalledWith(310);
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(screen.getByRole('separator').getAttribute('aria-valuenow')).toBe('480');
    await userEvent.keyboard('{Home}');
    expect(onWidthChange).toHaveBeenLastCalledWith(200);

    rerender(<Sidebar key="end" side="end" onWidthChange={onWidthChange} defaultWidth={300} />);
    act(() => screen.getByRole('separator').focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(onWidthChange).toHaveBeenLastCalledWith(290);
  });

  it('an item is a link with href and a button without; active is the current page', async () => {
    const onPress = vi.fn();
    render(<Sidebar><Sidebar.Item href="#a" label="Link" active /><Sidebar.Item label="Button" onPress={onPress} /></Sidebar>);
    expect(screen.getByRole('link', { name: 'Link' }).getAttribute('aria-current')).toBe('page');
    await userEvent.click(screen.getByRole('button', { name: 'Button' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Sidebar.Content infiniteScroll', () => {
  it('is off by default: no observer, no status row', () => {
    const { container } = render(paged());
    expect(FakeObserver.created).toBe(0);
    expect(container.querySelector('[data-slot="sidebar-load-more"]')).toBeNull();
  });

  it('asks for the configured page size, one page at a time, until there is no more', async () => {
    const settle: (() => void)[] = [];
    const onLoadMore = vi.fn(() => new Promise<void>((resolve) => settle.push(resolve)));
    const { rerender } = render(paged({ hasMore: true, onLoadMore, pageSize: 25, scrollOffset: 0.5 }));
    expect(FakeObserver.live[0]!.options.rootMargin).toBe('0% 0% 50% 0%');
    expect((FakeObserver.live[0]!.options.root as HTMLElement).dataset.slot).toBe('sidebar-content');

    await reachEnd();
    expect(onLoadMore).toHaveBeenCalledExactlyOnceWith({ pageSize: 25 });
    expect(screen.getByRole('status').textContent).toBe('Loading more…');
    expect(FakeObserver.live).toHaveLength(0); // nothing is asked for while a page is on its way

    await act(async () => settle[0]!());
    await reachEnd(); // the end is still in view: the next page follows
    expect(onLoadMore).toHaveBeenCalledTimes(2);

    rerender(paged({ hasMore: false, onLoadMore, pageSize: 25 }));
    await act(async () => settle[1]!());
    expect(FakeObserver.live).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('follows the caller\'s isLoading when onLoadMore returns nothing', async () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(paged({ hasMore: true, onLoadMore }));
    await reachEnd();
    expect(onLoadMore).toHaveBeenCalledExactlyOnceWith({ pageSize: 50 });
    rerender(paged({ hasMore: true, onLoadMore, isLoading: true }));
    expect(FakeObserver.live).toHaveLength(0);
    rerender(paged({ hasMore: true, onLoadMore, isLoading: false }));
    await reachEnd();
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it('goes on after a page that arrives in the same render as its loading state', async () => {
    function InMemory() {
      const [count, setCount] = useState(1);
      return (
        <Sidebar><Sidebar.Content infiniteScroll={{ hasMore: count < 3, onLoadMore: () => setCount((n) => n + 1) }}>
          {Array.from({ length: count }, (_, i) => <Sidebar.Item key={i} label={`Item ${i + 1}`} />)}
        </Sidebar.Content></Sidebar>
      );
    }
    render(<InMemory />);
    await reachEnd();
    await reachEnd();
    expect(screen.getByRole('button', { name: 'Item 3' })).toBeTruthy();
    expect(FakeObserver.live).toHaveLength(0);
  });

  it.each([
    ['a rejected promise', { onLoadMore: vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined) }],
    ['the caller\'s isError', { onLoadMore: vi.fn().mockResolvedValue(undefined), isError: true }],
  ])('stops on %s until Retry is pressed', async (_name, props) => {
    render(paged({ hasMore: true, ...props }));
    await reachEnd();
    const calls = props.onLoadMore.mock.calls.length;
    expect(FakeObserver.live).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toBe('Could not load more. Retry');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(props.onLoadMore).toHaveBeenCalledTimes(calls + 1);
  });
});
