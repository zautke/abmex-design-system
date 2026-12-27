import preview from '@abmex/storybook/preview';
import { SidebarItem } from '../../contract/__tests__/parts/Sidebar';
import { Sidebar } from './Sidebar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar/SidebarItem',
  component: SidebarItem,
  args: { label: 'Quarterly report', description: '12 pages', active: false, isDisabled: false },
  argTypes: { className: { control: false }, slotProps: { control: false } },
  render: (args) => (
    <div className="flex h-64 bg-bg">
      <Sidebar aria-label="Workspace" showTrigger={false} showRail={false}>
        <Sidebar.Content><Sidebar.Item {...args} /></Sidebar.Content>
      </Sidebar>
    </div>
  ),
});

export const Default = meta.story({});

/** The current page: `aria-current="page"`. */
export const Active = meta.story({ args: { active: true } });

/** With `href` the row is a link. */
export const AsLink = meta.story({ args: { href: '#report' } });
