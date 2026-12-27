import preview from '@abmex/storybook/preview';
import { SidebarRail } from '../../contract/__tests__/parts/Sidebar';
import { Sidebar } from './Sidebar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar/SidebarRail',
  component: SidebarRail,
  args: { step: 10 },
  argTypes: { className: { control: false } },
  render: (args) => (
    <div className="flex h-64 bg-bg">
      <Sidebar aria-label="Workspace" showTrigger={false} showRail={false}>
        <><Sidebar.Content>Drag the edge, or focus it and use the arrow keys.</Sidebar.Content><Sidebar.Rail {...args} /></>
      </Sidebar>
    </div>
  ),
});

export const Default = meta.story({});
