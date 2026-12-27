import preview from '@abmex/storybook/preview';
import { GridListSection } from '../../contract/__tests__/parts/GridList';
import { GridList } from './GridList';

// GridList.Section renders only inside a GridList; the controls drive the first section.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/GridList/GridListSection',
  component: GridListSection,
  args: { id: 'today', 'aria-label': 'Today' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false }, value: { control: false } },
  render: (args) => (
    <GridList aria-label="Files" className="max-w-80 border border-border rounded-base">
      <GridList.Section {...args}>
        <GridList.Header>Today</GridList.Header>
        <GridList.Item id="report">Quarterly report.pdf</GridList.Item>
      </GridList.Section>
      <GridList.Section id="earlier">
        <GridList.Header>Earlier</GridList.Header>
        <GridList.Item id="budget">Budget 2027.xlsx</GridList.Item>
      </GridList.Section>
    </GridList>
  ),
});

export const Default = meta.story({});
