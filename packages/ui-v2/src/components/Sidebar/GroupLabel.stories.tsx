import preview from '@abmex/storybook/preview';
import { SidebarGroupLabel } from '../../contract/__tests__/parts/Sidebar';
import { Sidebar } from './Sidebar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar/SidebarGroupLabel',
  component: SidebarGroupLabel,
  args: { children: 'Library' },
  argTypes: { className: { control: false } },
  render: (args) => (
    <div className="flex h-64 bg-bg">
      <Sidebar aria-label="Workspace" showTrigger={false} showRail={false}>
        <Sidebar.Content><Sidebar.Group aria-label="Library"><Sidebar.GroupLabel {...args} /><Sidebar.Item label="Projects" /></Sidebar.Group></Sidebar.Content>
      </Sidebar>
    </div>
  ),
});

export const Default = meta.story({});
