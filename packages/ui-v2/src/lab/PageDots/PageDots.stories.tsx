import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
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

export const Default = meta.story({});
export const Many = meta.story({ args: { count: 12, index: 4 } });
/** `dotClassName` restyles the dots: here a square mark. */
export const SquareDots = meta.story({ args: { dotClassName: 'after:rounded-none' } });
export const Unstyled = meta.story({ args: { unstyled: true } });
