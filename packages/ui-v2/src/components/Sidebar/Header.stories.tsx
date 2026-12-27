import preview from '@abmex/storybook/preview';
import { SidebarHeader } from '../../contract/__tests__/parts/Sidebar';
import { Sidebar } from './Sidebar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar/SidebarHeader',
  component: SidebarHeader,
  args: { children: 'Workspace' },
  argTypes: { className: { control: false } },
  render: (args) => (
    <div className="flex h-64 bg-bg">
      <Sidebar aria-label="Workspace" showTrigger={false} showRail={false}>
        <Sidebar.Header {...args} />
      </Sidebar>
    </div>
  ),
});

export const Default = meta.story({});
