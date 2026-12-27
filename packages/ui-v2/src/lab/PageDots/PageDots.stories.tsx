import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { PageDots } from './PageDots';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Lab/PageDots',
  component: PageDots,
  args: { count: 5, index: 0, unstyled: false, onIndexChange: fn() },
  argTypes: { count: { control: { type: 'number', min: 1, max: 12 } }, className: { control: false }, dotClassName: { control: false }, dotLabel: { control: false } },
  render: function Render(args) {
    const [index, setIndex] = useState(args.index);
    return <PageDots {...args} index={Math.min(index, args.count - 1)} onIndexChange={(next) => { setIndex(next); args.onIndexChange?.(next); }} />;
  },
});

/** One Tab stop: arrow keys move between the dots, Enter or Space selects. */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const dot = (page: number) => canvas.getByRole('radio', { name: `Go to page ${page}` });
    await userEvent.click(dot(3));
    await expect(dot(3)).toBeChecked();
    await expect(args.onIndexChange).toHaveBeenLastCalledWith(2);
    await userEvent.keyboard('{ArrowRight}');
    await expect(dot(4)).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(dot(4)).toBeChecked();
    await expect(dot(3)).not.toBeChecked();
  },
});
export const Many = meta.story({ args: { count: 12, index: 4 } });
/** `dotClassName` restyles the dots: here a square mark. */
export const SquareDots = meta.story({ args: { dotClassName: 'after:rounded-none' } });
/** `unstyled` drops the size and the mark, so a bare dot cannot be seen: give it a look through `dotClassName`. */
export const Unstyled = meta.story({ args: { unstyled: true, dotClassName: 'size-6 border border-border-strong selected:bg-primary' } });
