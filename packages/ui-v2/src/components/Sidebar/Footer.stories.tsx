import preview from '@abmex/storybook/preview';
import { SidebarFooter } from '../../contract/__tests__/parts/Sidebar';
import { Sidebar } from './Sidebar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar/SidebarFooter',
  component: SidebarFooter,
  args: { children: '3 projects' },
  argTypes: { className: { control: false } },
  render: (args) => (
    <div className="flex h-64 bg-bg">
      <Sidebar aria-label="Workspace" showTrigger={false} showRail={false}>
        <Sidebar.Content><Sidebar.Item label="Projects" /></Sidebar.Content>
        <Sidebar.Footer {...args} />
      </Sidebar>
    </div>
  ),
});

export const Default = meta.story({});
