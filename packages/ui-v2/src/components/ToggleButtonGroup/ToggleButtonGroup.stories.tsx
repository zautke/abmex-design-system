import preview from '@abmex/storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ColumnsGlyph } from '../Glyph/Glyph';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ToggleButtonGroup } from './ToggleButtonGroup';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ToggleButtonGroup',
  component: ToggleButtonGroup,
  args: {"variant": "spaced", "selectionMode": "single", "orientation": "horizontal", "aria-label": "Alignment", "unstyled": false},
  argTypes: {
    variant: { control: 'inline-radio', options: ['spaced', 'joined'] },
    className: { control: false },
    style: { control: false },
  },
  render: (args) => (
    <ToggleButtonGroup {...args} defaultSelectedKeys={['left']}>
      <ToggleButton id="left">Left</ToggleButton>
      <ToggleButton id="center">Center</ToggleButton>
      <ToggleButton id="right">Right</ToggleButton>
    </ToggleButtonGroup>
  ),
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });

/** One frame around options that exclude each other. */
export const Joined = meta.story({ args: { variant: 'joined' } });
export const JoinedVertical = meta.story({ args: { variant: 'joined', orientation: 'vertical' } });

/**
 * A view selector: two views by name, and between them an icon that shows both. One is always chosen
 * (`disallowEmptySelection`). It keeps one line and its own width in a container of any size, here 320 px.
 */
export const ViewSelector = meta.story({
  args: { variant: 'joined', 'aria-label': 'View', disallowEmptySelection: true, onSelectionChange: fn() },
  render: (args) => (
    <div className="flex w-80 items-center justify-between gap-2 text-sm">
      <span className="min-w-0 truncate">A document with a long name</span>
      <ToggleButtonGroup {...args} defaultSelectedKeys={['both']} className="shrink-0">
        <ToggleButton id="page" size="sm">Page</ToggleButton>
        <TooltipTrigger>
          <ToggleButton id="both" size="sm" iconOnly aria-label="Page and source side by side"><ColumnsGlyph /></ToggleButton>
          <Tooltip>Page and source side by side</Tooltip>
        </TooltipTrigger>
        <ToggleButton id="source" size="sm">Source</ToggleButton>
      </ToggleButtonGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const both = canvas.getByRole('radio', { name: 'Page and source side by side' });
    const source = canvas.getByRole('radio', { name: 'Source' });
    await expect(both).toBeChecked();
    await userEvent.click(both);
    await expect(both).toBeChecked();
    await userEvent.keyboard('{ArrowRight}');
    await expect(source).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(source).toBeChecked();
    const [a, b] = [both.getBoundingClientRect(), source.getBoundingClientRect()];
    await expect(a.height).toBe(b.height);
    await expect(a.width).toBe(a.height);
    await expect(a.top).toBe(b.top);
  },
});
