import preview from '@abmex/storybook/preview';
import { SidebarTrigger } from '../../contract/__tests__/parts/Sidebar';
import { Sidebar } from './Sidebar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar/SidebarTrigger',
  component: SidebarTrigger,
  args: { isDisabled: false },
  argTypes: { className: { control: false }, render: { control: false }, style: { control: false } },
  render: (args) => (
    <div className="flex h-64 bg-bg">
      <Sidebar aria-label="Workspace" showTrigger={false} showRail={false}>
        <><Sidebar.Trigger {...args} /><Sidebar.Content><Sidebar.Item label="Projects" /></Sidebar.Content></>
      </Sidebar>
    </div>
  ),
});

export const Default = meta.story({});
