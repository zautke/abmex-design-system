import preview from '@abmex/storybook/preview';
import { GridListHeader } from '../../contract/__tests__/parts/GridList';
import { GridList } from './GridList';

// GridList.Header renders only inside a GridList.Section; the controls drive the first header.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/GridList/GridListHeader',
  component: GridListHeader,
  args: { children: 'Today' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <GridList aria-label="Files" className="max-w-80 border border-border rounded-base">
      <GridList.Section id="today">
        <GridList.Header {...args} />
        <GridList.Item id="report">Quarterly report.pdf</GridList.Item>
      </GridList.Section>
    </GridList>
  ),
});

export const Default = meta.story({});
