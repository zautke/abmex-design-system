import preview from '@abmex/storybook/preview';
import { useState, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Tabs, type TabsProps } from './Tabs';

const sections = [
  { id: 'overview', label: 'Overview', body: 'A summary of the project.' },
  { id: 'activity', label: 'Activity', body: 'Recent changes and comments.' },
  { id: 'settings', label: 'Settings', body: 'Names, members and permissions.' },
];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tabs',
  component: Tabs,
  args: { variant: 'plain', density: 'compact', orientation: 'horizontal', keyboardActivation: 'automatic', isDisabled: false, unstyled: false, onSelectionChange: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'folder'] },
    density: { control: 'inline-radio', options: ['compact', 'comfortable'] },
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

const files = ['Overview', 'Activity', 'Quarterly report, second draft', 'Members and permissions', 'Integrations', 'Billing', 'Audit trail', 'Settings'];

/** The folder's panel has no padding of its own: content that fills the paper (a table, an editor) meets its edge. */
const FolderTabs = ({ labels = files, ...props }: TabsProps & { labels?: string[] }) => (
  <Tabs {...props}>
    <Tabs.List aria-label="Project">
      {labels.map((label) => <Tabs.Tab key={label} id={label}>{label}</Tabs.Tab>)}
    </Tabs.List>
    <Tabs.Panels>
      {labels.map((label) => <Tabs.Panel key={label} id={label} className="p-3 text-sm">{label}: names, dates and notes.</Tabs.Panel>)}
    </Tabs.Panels>
  </Tabs>
);

/** Use the folder look when the tabs are the page's main surface: the selected tab and its panel read as one sheet of paper. */
export const Folder = meta.story({
  args: { variant: 'folder' },
  render: (args) => <FolderTabs {...args} labels={files.slice(0, 3)} />,
});

/** Taller tabs. The text size is the same in both densities. */
export const FolderComfortable = meta.story({
  args: { variant: 'folder', density: 'comfortable' },
  render: (args) => <FolderTabs {...args} labels={files.slice(0, 3)} disabledKeys={['Activity']} />,
});

/**
 * More tabs than fit. The strip scrolls inside itself (wheel, touch, or the two buttons), fades at the
 * clipped edge, and brings the selected tab into view; the page never widens.
 */
export const FolderOverflow = meta.story({
  args: { variant: 'folder', defaultSelectedKey: 'Billing' },
  render: (args) => <div className="w-80"><FolderTabs {...args} /></div>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scroller = canvasElement.querySelector<HTMLElement>('[data-slot="tabs-scroller"]')!;
    const inView = (name: string) => {
      const view = scroller.getBoundingClientRect();
      const tab = canvas.getByRole('tab', { name }).getBoundingClientRect();
      return tab.left >= view.left - 1 && tab.right <= view.right + 1;
    };
    await waitFor(() => expect(inView('Billing')).toBe(true));
    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    await expect(canvasElement.querySelector('[data-slot="tabs"]')!.getBoundingClientRect().width).toBeLessThanOrEqual(320);

    canvas.getByRole('tab', { name: 'Billing' }).focus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true');
    // The strip glides there; on a busy machine that outlasts the default second.
    const glided = { timeout: 5000 };
    await waitFor(() => expect(inView('Settings')).toBe(true), glided);
    await waitFor(() => expect(scroller).toHaveAttribute('data-overflow-end', 'false'), glided);

    await userEvent.click(canvasElement.querySelector('[data-slot="tabs-scroll-button"][data-edge="start"]')!);
    await waitFor(() => expect(scroller).toHaveAttribute('data-overflow-end', 'true'), glided);
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveFocus();
  },
});

const Width = ({ width, children }: { width: string; children: ReactNode }) => <div style={{ width }}>{children}</div>;

/** The same tabs in containers of 320, 480, 768 and 1280 px: what adapts is the strip, by its container and not by the window. */
export const FolderContainerWidths = meta.story({
  args: { variant: 'folder' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 4)' }}>
      {['20rem', '30rem', '48rem', '80rem'].map((width) => (
        <Width key={width} width={width}><FolderTabs {...args} labels={files.slice(0, 5)} /></Width>
      ))}
    </div>
  ),
});

function KeptPanels(args: TabsProps) {
  const [selected, setSelected] = useState<TabsProps['selectedKey']>('draft');
  return (
    <Tabs {...args} selectedKey={selected} onSelectionChange={setSelected}>
      <Tabs.List aria-label="Note">
        <Tabs.Tab id="draft">Draft</Tabs.Tab>
        <Tabs.Tab id="history">History</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel id="draft" shouldForceMount className="p-3 text-sm">
          <label>Note <input className="rounded-base border bg-field px-2 text-fg" /></label>
        </Tabs.Panel>
        <Tabs.Panel id="history" className="p-3 text-sm">No earlier versions.</Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  );
}

/** `shouldForceMount` keeps a panel's own state (text, scroll, plain DOM) while another tab is shown. The folder look hides it meanwhile. */
export const FolderKeptPanel = meta.story({
  args: { variant: 'folder' },
  render: (args) => <KeptPanels {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const note = canvas.getByRole('textbox', { name: 'Note' });
    await userEvent.type(note, 'Call back');
    await userEvent.click(canvas.getByRole('tab', { name: 'History' }));
    await expect(note).not.toBeVisible();
    await userEvent.click(canvas.getByRole('tab', { name: 'Draft' }));
    await expect(note).toBeVisible();
    await expect(note).toHaveValue('Call back');
  },
});
