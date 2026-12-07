import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ButtonGroup } from '../button-group';
import { Tabs } from './index';
import type { TabsOrientation } from './Tabs';

const docs = [
  { value: 'readme', label: 'README.md', meta: 'Markdown · 2 min', color: 'var(--info)' },
  { value: 'plan', label: 'Release plan.md', meta: 'Markdown · 5 min', color: 'var(--emphasis)', dirty: true },
  { value: 'notes', label: 'Meeting notes from the quarterly planning session.md', meta: 'Markdown · 1 h', color: 'var(--warning)' },
  { value: 'data', label: 'results.csv', meta: 'Table · 3 h', color: 'var(--success)' },
];

const panel = { padding: 'calc(var(--spacing) * 4)', color: 'var(--fg)', minHeight: '8rem' };

function Sheets({ orientation = 'horizontal', density, motion, onValueChange }: { orientation?: TabsOrientation; density?: 'compact' | 'comfortable'; motion?: 'standard' | 'reduced' | 'none'; onValueChange?: (v: string) => void }) {
  const [open, setOpen] = useState(docs);
  const [value, setValue] = useState('readme');
  const List = orientation === 'vertical' ? Tabs.Rail : Tabs.SheetList;
  const select = (v: string) => { setValue(v); onValueChange?.(v); };
  // Closing the selected document selects its right neighbour, or the left one at the end.
  const close = (closed: string) => {
    const index = open.findIndex(d => d.value === closed);
    const rest = open.filter(d => d.value !== closed);
    setOpen(rest);
    const next = rest[Math.min(index, rest.length - 1)];
    if (closed === value && next) select(next.value);
  };
  return (
    <Tabs value={value} onValueChange={select} orientation={orientation} density={density} motion={motion} style={{ height: '20rem' }}>
      <List aria-label="Open documents">
        {open.map(doc => (
          <Tabs.Tab key={doc.value} value={doc.value} color={doc.color} dirty={doc.dirty}>
            <Tabs.Tab.Label>{doc.label}</Tabs.Tab.Label>
            <Tabs.Tab.Meta>{doc.meta}</Tabs.Tab.Meta>
            <Tabs.Tab.Close label={doc.label} onClose={() => close(doc.value)} />
          </Tabs.Tab>
        ))}
      </List>
      {open.map(doc => <Tabs.Panel key={doc.value} value={doc.value} style={panel}>{doc.label}</Tabs.Panel>)}
    </Tabs>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/Tabs',
  component: Tabs,
  args: { orientation: 'horizontal', density: 'comfortable', motion: 'standard', onValueChange: fn() },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    density: { control: 'inline-radio', options: ['comfortable', 'compact'] },
    motion: { control: 'inline-radio', options: ['standard', 'reduced', 'none'] },
  },
  render: args => <Sheets orientation={args.orientation} density={args.density} motion={args.motion} onValueChange={args.onValueChange} />,
});

export const Default = meta.story({});

export const Rail = meta.story({ args: { orientation: 'vertical' } });

export const Compact = meta.story({ args: { density: 'compact' } });

export const DisabledTab = meta.story({
  render: () => (
    <Tabs defaultValue="a">
      <Tabs.SheetList aria-label="Sections">
        <Tabs.Tab value="a"><Tabs.Tab.Label>Overview</Tabs.Tab.Label></Tabs.Tab>
        <Tabs.Tab value="b" disabled><Tabs.Tab.Label>Billing</Tabs.Tab.Label></Tabs.Tab>
        <Tabs.Tab value="c"><Tabs.Tab.Label>Members</Tabs.Tab.Label></Tabs.Tab>
      </Tabs.SheetList>
      <Tabs.Panel value="a" style={panel}>Overview</Tabs.Panel>
      <Tabs.Panel value="b" style={panel}>Billing</Tabs.Panel>
      <Tabs.Panel value="c" style={panel}>Members</Tabs.Panel>
    </Tabs>
  ),
});

export const WithSwitcherAndOrientationToggle = meta.story({
  render: () => {
    const [orientation, setOrientation] = useState<TabsOrientation>('horizontal');
    const [value, setValue] = useState('readme');
    const List = orientation === 'vertical' ? Tabs.Rail : Tabs.SheetList;
    const tools = (
      <ButtonGroup aria-label="Tab layout">
        <Tabs.OrientationToggle value={orientation} onValueChange={setOrientation} />
        <Tabs.Switcher groups={[{ label: 'Documents', items: docs.map(({ value, label, meta, color }) => ({ value, label, meta, color })) }]} />
      </ButtonGroup>
    );
    return (
      <Tabs value={value} onValueChange={setValue} orientation={orientation} style={{ height: '20rem' }}>
        <List aria-label="Open documents" after={tools}>
          {docs.map(doc => <Tabs.Tab key={doc.value} value={doc.value} color={doc.color}><Tabs.Tab.Label>{doc.label}</Tabs.Tab.Label></Tabs.Tab>)}
        </List>
        {docs.map(doc => <Tabs.Panel key={doc.value} value={doc.value} style={panel}>{doc.label}</Tabs.Panel>)}
      </Tabs>
    );
  },
});

export const RenameAndChip = meta.story({
  render: () => {
    const [name, setName] = useState('Untitled draft');
    return (
      <Tabs defaultValue="a">
        <Tabs.SheetList aria-label="Drafts">
          <Tabs.Tab value="a" color="var(--primary)">
            <Tabs.Tab.Chip>MD</Tabs.Tab.Chip>
            <Tabs.Tab.Label onRename={setName}>{name}</Tabs.Tab.Label>
          </Tabs.Tab>
        </Tabs.SheetList>
        <Tabs.Panel value="a" style={panel}>Double-click the tab name to rename it.</Tabs.Panel>
      </Tabs>
    );
  },
});
