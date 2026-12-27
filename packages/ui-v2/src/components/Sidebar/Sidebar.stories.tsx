import { useCallback, useRef, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { IconButton } from '../IconButton';
import { TrashGlyph } from '../Glyph';
import { Sidebar, useSidebar, type SidebarInfiniteScroll, type SidebarProps } from './Sidebar';

const icon = (path: string) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={path} /></svg>
);
const FOLDER = icon('M2 4h4l1.5 2H14v7H2z');
const PAGE = icon('M4 2h5l3 3v9H4z');

function WidthReadout() {
  const { width } = useSidebar();
  return <span className="text-xs text-fg-muted">{width} pixels wide</span>;
}

function Workspace(props: SidebarProps) {
  const sidebar = (
    <Sidebar aria-label="Workspace" {...props}>
      <Sidebar.Content>
        <Sidebar.Group aria-label="Library">
          <Sidebar.GroupLabel>Library</Sidebar.GroupLabel>
          <Sidebar.Item href="#projects" label="Projects" icon={FOLDER} active />
          <Sidebar.Item href="#documents" label="Documents" icon={PAGE} />
          <Sidebar.Item label="Archive" icon={FOLDER} isDisabled />
        </Sidebar.Group>
        <Sidebar.Group aria-label="Recent">
          <Sidebar.GroupLabel>Recent</Sidebar.GroupLabel>
          <Sidebar.Item label="Quarterly report" description="12 pages" icon={PAGE} trailing={<IconButton size="sm" variant="ghost" label="Remove Quarterly report" icon={<TrashGlyph />} />} />
        </Sidebar.Group>
      </Sidebar.Content>
    </Sidebar>
  );
  const page = <p className="flex-1 p-4 text-fg">Page content</p>;
  return <div className="flex h-104 bg-bg">{props.side === 'end' ? <>{page}{sidebar}</> : <>{sidebar}{page}</>}</div>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar',
  component: Sidebar,
  args: { side: 'start', defaultWidth: 280, minWidth: 200, maxWidth: 480, collapsedWidth: 64, collapseToIcons: true, showTrigger: true, showRail: true, unstyled: false, onCollapsedChange: fn(), onWidthChange: fn() },
  argTypes: { side: { control: 'inline-radio', options: ['start', 'end'] }, className: { control: false } },
  render: (args) => <Workspace {...args} />,
});

/** Groups of links and buttons, a trigger that collapses the sidebar, and a rail that resizes it. */
export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('button', { name: 'Remove Quarterly report' }).querySelector('svg')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse sidebar' }));
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(canvas.getByRole('button', { name: 'Expand sidebar' }));
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(false);
  },
});

const middle = (element: Element) => { const box = element.getBoundingClientRect(); return box.left + box.width / 2; };

/** Collapsed to icons: the icons sit in the middle of the column, and the items keep their names for assistive technology. */
export const CollapsedToIcons = meta.story({
  args: { defaultCollapsed: true },
  play: async ({ canvas }) => {
    const column = middle(canvas.getByRole('navigation', { name: 'Workspace' }));
    for (const glyph of [canvas.getByRole('link', { name: 'Projects' }), canvas.getByRole('button', { name: 'Expand sidebar' })]) {
      await expect(Math.abs(middle(glyph.querySelector('svg')!) - column)).toBeLessThan(2);
    }
  },
});

export const EndSide = meta.story({ args: { side: 'end' } });

/** The rail is a focusable separator: arrow keys resize, Home and End go to the limits. */
export const KeyboardResize = meta.story({
  render: (args) => (
    <div className="flex h-64 bg-bg"><Sidebar aria-label="Workspace" {...args}><Sidebar.Content><WidthReadout /></Sidebar.Content></Sidebar></div>
  ),
  play: async ({ canvas, userEvent, args }) => {
    const rail = canvas.getByRole('separator');
    rail.focus();
    await userEvent.keyboard('{End}');
    await expect(getComputedStyle(rail).backgroundColor).not.toBe('rgba(0, 0, 0, 0)'); // keyboard focus is visible
    await expect(args.onWidthChange).toHaveBeenLastCalledWith(480);
    await expect(canvas.getByText('480 pixels wide')).toBeVisible();
  },
});

interface PagedProps extends Pick<SidebarInfiniteScroll, 'pageSize' | 'scrollOffset'> {
  total: number;
  /** The page that fails once, counted from 1. */
  failsAt?: number;
}

/** A list served in pages from memory, after a short wait. */
function PagedList({ total, pageSize = 50, scrollOffset, failsAt }: PagedProps) {
  const [count, setCount] = useState(pageSize);
  const failed = useRef(false);
  const onLoadMore = useCallback(async ({ pageSize: size }: { pageSize: number }) => {
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (failsAt && count === (failsAt - 1) * size && !failed.current) {
      failed.current = true;
      throw new Error('offline');
    }
    setCount((current) => Math.min(total, current + size));
  }, [count, failsAt, total]);
  const shown = Math.min(count, total);
  return (
    <div className="flex h-104 bg-bg">
      <Sidebar aria-label="Library" showTrigger={false}>
        <Sidebar.Header>{shown} of {total} loaded</Sidebar.Header>
        <Sidebar.Content data-testid="scroller" infiniteScroll={{ hasMore: shown < total, onLoadMore, pageSize, scrollOffset }}>
          <Sidebar.Group aria-label="Documents">
            {Array.from({ length: shown }, (_, index) => <Sidebar.Item key={index} label={`Document ${index + 1}`} description={`${(index % 8) + 2} pages`} icon={PAGE} />)}
          </Sidebar.Group>
        </Sidebar.Content>
      </Sidebar>
    </div>
  );
}

const toEnd = (element: HTMLElement) => { element.scrollTop = element.scrollHeight; };

/** `infiniteScroll` on `Sidebar.Content`: pages of `pageSize` items load as the end comes near, until all are there. */
export const InfiniteScroll = meta.story({
  render: () => <PagedList total={130} pageSize={40} />,
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId('scroller');
    for (const loaded of [80, 120, 130]) {
      toEnd(scroller);
      await waitFor(() => expect(canvas.getByText(`${loaded} of 130 loaded`)).toBeVisible());
    }
    await expect(canvas.queryByText('Loading more…')).toBeNull();
  },
});

/** Pages shorter than the view follow one another without scrolling, until the view is full. */
export const InfiniteScrollShortPages = meta.story({
  render: () => <PagedList total={8} pageSize={2} />,
  play: async ({ canvas }) => { await waitFor(() => expect(canvas.getByText('8 of 8 loaded')).toBeVisible(), { timeout: 4000 }); },
});

/** A failed page stops the loading; Retry asks for the same page again. */
export const InfiniteScrollError = meta.story({
  render: () => <PagedList total={60} pageSize={30} failsAt={2} />,
  play: async ({ canvas, userEvent }) => {
    toEnd(canvas.getByTestId('scroller'));
    await userEvent.click(await canvas.findByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(canvas.getByText('60 of 60 loaded')).toBeVisible());
  },
});
