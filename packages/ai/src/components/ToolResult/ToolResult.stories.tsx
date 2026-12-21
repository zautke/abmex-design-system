import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ToolResult } from './ToolResult';

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/ToolResult',
  component: ToolResult,
  args: {
    summary: 'Searched notes for "release plan"',
    children: '3 matches\nnotes.md:12  release plan draft\nnotes.md:48  release plan owners\ntodo.md:3   review release plan',
    onExpandedChange: fn(),
  },
  argTypes: {
    open: { control: 'boolean' },
    isExpanded: { control: false },
    summary: { control: 'text' },
    children: { control: 'text' },
    summaryProps: { control: false },
    onExpandedChange: { control: false },
    className: { control: 'text' },
    ref: { control: false },
  },
});

export const Default = meta.story({});

export const Open = meta.story({ args: { open: true } });

export const LongOutput = meta.story({
  args: {
    open: true,
    summary: 'Listed files in Example project',
    children: Array.from({ length: 24 }, (_, i) => `src/module-${i + 1}/index.ts  ${(i + 1) * 312} B`).join('\n'),
  },
});

export const RichSummary = meta.story({
  args: {
    open: true,
    summary: <span>Ran <code>format --check</code>: 0 issues</span>,
    children: 'Checked 42 files in 1.3 s.',
  },
});
