import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Tabs } from './Tabs';

const sections = [
  { id: 'overview', label: 'Overview', body: 'A summary of the project.' },
  { id: 'activity', label: 'Activity', body: 'Recent changes and comments.' },
  { id: 'settings', label: 'Settings', body: 'Names, members and permissions.' },
];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tabs',
  component: Tabs,
  args: { orientation: 'horizontal', keyboardActivation: 'automatic', isDisabled: false, unstyled: false, onSelectionChange: fn() },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    keyboardActivation: { control: 'inline-radio', options: ['automatic', 'manual'] },
    selectedKey: { control: false },
    className: { control: false },
    style: { control: false },
    render: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <Tabs {...args}>
      <Tabs.List aria-label="Project">
        {sections.map((s) => <Tabs.Tab key={s.id} id={s.id}>{s.label}</Tabs.Tab>)}
      </Tabs.List>
      <Tabs.Panels>
        {sections.map((s) => <Tabs.Panel key={s.id} id={s.id}>{s.body}</Tabs.Panel>)}
      </Tabs.Panels>
    </Tabs>
  ),
});

export const Default = meta.story({});
export const Vertical = meta.story({ args: { orientation: 'vertical' } });
export const Unstyled = meta.story({ args: { unstyled: true } });

/** Second composition: RAC's dynamic collection (items + render function) and a disabled tab. */
export const DynamicItems = meta.story({
  render: (args) => (
    <Tabs {...args} disabledKeys={['settings']}>
      <Tabs.List aria-label="Project" items={sections}>
        {(s) => <Tabs.Tab id={s.id}>{s.label}</Tabs.Tab>}
      </Tabs.List>
      <Tabs.Panels items={sections}>
        {(s) => <Tabs.Panel id={s.id}>{s.body}</Tabs.Panel>}
      </Tabs.Panels>
    </Tabs>
  ),
});
