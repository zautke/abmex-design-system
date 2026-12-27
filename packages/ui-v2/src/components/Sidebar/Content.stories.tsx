import preview from '@abmex/storybook/preview';
import { SidebarContent } from '../../contract/__tests__/parts/Sidebar';
import { Sidebar } from './Sidebar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sidebar/SidebarContent',
  component: SidebarContent,
  args: { children: 'The scroll container.' },
  argTypes: { className: { control: false }, infiniteScroll: { control: false }, slotProps: { control: false } },
  render: (args) => (
    <div className="flex h-64 bg-bg">
      <Sidebar aria-label="Workspace" showTrigger={false} showRail={false}>
        <Sidebar.Content {...args} />
      </Sidebar>
    </div>
  ),
});

export const Default = meta.story({});
