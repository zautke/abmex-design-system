import { Boxes, FileText, FolderOpen, Settings, Star } from 'lucide-react';
import preview from '@abmex/storybook/preview';
import { expect, fn } from 'storybook/test';
import { IconLabel, Sidebar, useSidebar } from './index';
import type { SidebarOwnProps } from './Sidebar';

const icon = 'size-4';

/** Reads the sidebar's state from inside it with `useSidebar()`. */
function WidthReadout() {
  const { collapsed, width } = useSidebar();
  return <span hidden={collapsed} className="text-xs text-fg-muted">{width} pixels wide</span>;
}

// Items hide their own label when the sidebar collapses to icons. Text a caller puts in the
// header, a group label or the footer is the caller's to hide: `IconLabel` or `useSidebar()`.
function Title({ children }: { children: string }) {
  return <IconLabel icon={<Boxes className={icon} />} label={children} collapsed={useSidebar().collapsed} />;
}

function GroupTitle({ children }: { children: string }) {
  return <span hidden={useSidebar().collapsed}>{children}</span>;
}

function Workspace(props: SidebarOwnProps) {
  const sidebar = (
    <Sidebar aria-label="Workspace" {...props}>
      <Sidebar.Header><Title>Workspace</Title></Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group aria-label="Library">
          <Sidebar.GroupLabel><GroupTitle>Library</GroupTitle></Sidebar.GroupLabel>
          <Sidebar.Item href="#projects" label="Projects" icon={<FolderOpen className={icon} />} active />
          <Sidebar.Item href="#documents" label="Documents" icon={<FileText className={icon} />} />
          <Sidebar.Item label="Favourites" icon={<Star className={icon} />} disabled />
        </Sidebar.Group>
        <Sidebar.Group aria-label="Account">
          <Sidebar.GroupLabel><GroupTitle>Account</GroupTitle></Sidebar.GroupLabel>
          <Sidebar.Item label="Settings" icon={<Settings className={icon} />} />
        </Sidebar.Group>
      </Sidebar.Content>
      <Sidebar.Footer><WidthReadout /></Sidebar.Footer>
    </Sidebar>
  );
  const page = <p className="flex-1 p-4 text-fg">Page content</p>;
  return (
    <div className="flex bg-bg" style={{ height: '26rem' }}>
      {props.side === 'right' ? <>{page}{sidebar}</> : <>{sidebar}{page}</>}
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Sidebar',
  component: Sidebar,
  args: { side: 'left', defaultWidth: 280, collapsible: true, collapseToIcons: true, showToggle: true, showRail: true, onCollapsedChange: fn(), onWidthChange: fn() },
  argTypes: { side: { control: 'inline-radio', options: ['left', 'right'] } },
  render: (args) => <Workspace {...(args as SidebarOwnProps)} />,
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole('button', { expanded: true });
    await userEvent.click(trigger);
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(true);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  },
});

export const CollapsedToIcons = meta.story({
  args: { defaultCollapsed: true },
  play: async ({ canvas }) => {
    for (const text of ['Workspace', 'Library', 'Account']) await expect(canvas.getByText(text)).not.toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Projects' })).toBeVisible();
  },
});

export const RightSide = meta.story({ args: { side: 'right' } });

// The rail is a focusable separator: arrow keys resize, Home and End go to the limits.
export const KeyboardResize = meta.story({
  args: { minWidth: 200, maxWidth: 480 },
  play: async ({ canvas, userEvent, args }) => {
    canvas.getByRole('separator').focus();
    await userEvent.keyboard('{End}');
    await expect(args.onWidthChange).toHaveBeenLastCalledWith(480);
    await expect(canvas.getByText('480 pixels wide')).toBeVisible();
  },
});

export const FixedWidth = meta.story({ args: { collapsible: false, showRail: false } });
