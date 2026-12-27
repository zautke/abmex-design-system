import preview from '@abmex/storybook/preview';
import { TabsTab } from '../../contract/__tests__/parts/Tabs';
import { Tabs } from './Tabs';

// Tabs.Tab renders only inside Tabs.List; the controls drive the second tab.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tabs/Tab',
  component: TabsTab,
  args: { id: 'activity', children: 'Activity', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Tabs>
      <Tabs.List aria-label="Project">
        <Tabs.Tab id="overview">Overview</Tabs.Tab>
        <Tabs.Tab {...args} />
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel id="overview">A summary of the project.</Tabs.Panel>
        <Tabs.Panel id="activity">Recent changes and comments.</Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
