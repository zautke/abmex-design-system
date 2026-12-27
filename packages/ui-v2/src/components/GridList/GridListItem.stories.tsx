import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { GridListItem } from '../../contract/__tests__/parts/GridList';
import { Button } from '../Button/Button';
import { GridList } from './GridList';

// GridList.Item renders only inside a GridList; the controls drive the first item.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/GridList/GridListItem',
  component: GridListItem,
  args: { id: 'report', textValue: 'Quarterly report.pdf', isDisabled: false, onAction: fn() },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, value: { control: false }, render: { control: false } },
  render: (args) => (
    <GridList aria-label="Files" selectionMode="single" className="max-w-80 border border-border rounded-base">
      <GridList.Item {...args}>
        <span className="flex-1">Quarterly report.pdf</span>
        <Button size="sm" variant="ghost" aria-label="Share Quarterly report.pdf">Share</Button>
      </GridList.Item>
      <GridList.Item id="budget">Budget 2027.xlsx</GridList.Item>
    </GridList>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
