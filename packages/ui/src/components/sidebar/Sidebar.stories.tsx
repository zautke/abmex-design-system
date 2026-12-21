import { FileText, FolderOpen, Settings, Star } from 'lucide-react';
import preview from '@abmex/storybook/preview';
import { expect, fn } from 'storybook/test';
import { Sidebar, useSidebar } from './index';
import type { SidebarOwnProps } from './Sidebar';

const icon = 'size-4';

/** Reads the sidebar's state from inside it with `useSidebar()`. */
function WidthReadout() {
  const { collapsed, width } = useSidebar();
  return <span className="text-xs text-fg-muted">{collapsed ? 'Collapsed' : `${width} pixels wide`}</span>;
}

function Workspace(props: SidebarOwnProps) {
  const sidebar = (
    <Sidebar aria-label="Workspace" {...props}>
      <Sidebar.Header>Workspace</Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group aria-label="Library">
          <Sidebar.GroupLabel>Library</Sidebar.GroupLabel>
          <Sidebar.Item href="#projects" label="Projects" icon={<FolderOpen className={icon} />} active />
          <Sidebar.Item href="#documents" label="Documents" icon={<FileText className={icon} />} />
          <Sidebar.Item label="Favourites" icon={<Star className={icon} />} disabled />
        </Sidebar.Group>
        <Sidebar.Group aria-label="Account">
          <Sidebar.GroupLabel>Account</Sidebar.GroupLabel>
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

export const CollapsedToIcons = meta.story({ args: { defaultCollapsed: true } });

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
