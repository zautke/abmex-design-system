import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { GridList } from './GridList';

const files = [
  { id: 'report', name: 'Quarterly report.pdf' },
  { id: 'budget', name: 'Budget 2027.xlsx' },
  { id: 'notes', name: 'Meeting notes.md' },
];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/GridList',
  component: GridList,
  args: { 'aria-label': 'Files', selectionMode: 'multiple', unstyled: false, onSelectionChange: fn(), onAction: fn() },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    selectedKeys: { control: false },
    items: { control: false },
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <GridList {...args} items={files} className="max-w-80 border border-border rounded-base">
      {(file) => (
        <GridList.Item id={file.id} textValue={file.name}>
          <Checkbox slot="selection" />
          <span className="flex-1">{file.name}</span>
          <Button size="sm" variant="ghost" aria-label={`Share ${file.name}`}>Share</Button>
        </GridList.Item>
      )}
    </GridList>
  ),
});

export const Default = meta.story({});
/** Second composition: sections with headers, no selection, actions only. */
export const Sections = meta.story({
  args: { selectionMode: 'none' },
  render: (args) => (
    <GridList {...args} className="max-w-80 border border-border rounded-base">
      <GridList.Section>
        <GridList.Header>Today</GridList.Header>
        <GridList.Item id="report">Quarterly report.pdf</GridList.Item>
      </GridList.Section>
      <GridList.Section>
        <GridList.Header>Earlier</GridList.Header>
        <GridList.Item id="budget">Budget 2027.xlsx</GridList.Item>
        <GridList.Item id="notes">Meeting notes.md</GridList.Item>
      </GridList.Section>
    </GridList>
  ),
});
