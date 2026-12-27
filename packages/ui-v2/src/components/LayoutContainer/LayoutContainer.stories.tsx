import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { LayoutContainer, type LayoutContainerProps } from './LayoutContainer';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/LayoutContainer',
  component: LayoutContainer,
  args: { as: 'div', display: 'flex', direction: 'row', gap: 'sm', align: 'center', wrap: false, unstyled: false },
  argTypes: {
    as: { control: 'select', options: ['div', 'section', 'nav', 'ul', 'form'] },
    display: { control: 'inline-radio', options: ['flex', 'grid', 'block', 'split'] },
    direction: { control: 'inline-radio', options: ['row', 'column'] },
    gap: { control: 'inline-radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end', 'stretch'] },
    justify: { control: 'inline-radio', options: ['start', 'center', 'end', 'between'] },
    className: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <LayoutContainer {...args}>
      <Button>One</Button>
      <Button variant="outline">Two</Button>
      <Button variant="ghost">Three</Button>
    </LayoutContainer>
  ),
});

export const Default = meta.story({});
export const Column = meta.story({ args: { direction: 'column', align: 'start' } });

const lines = Array.from({ length: 30 }, (_, i) => `Line ${i + 1}`);
const Pane = ({ name, hidden }: { name: string; hidden?: boolean }) => (
  <section aria-label={name} tabIndex={0} hidden={hidden} className="rounded-base border border-border p-3 text-sm">
    {lines.map((line) => <p key={line}>{name}: {line}</p>)}
  </section>
);
const panes = (root: Element) => [...root.querySelectorAll<HTMLElement>('section')].map((pane) => pane.getBoundingClientRect());

/** Two panes of one subject. The container decides: 720 px (45rem) wide or more puts them side by side. */
export const Split = meta.story({
  args: { display: 'split', gap: 'md', align: undefined, className: 'h-80' },
  render: (args) => <LayoutContainer {...args}><Pane name="Text" /><Pane name="Source" /></LayoutContainer>,
});

/** One pixel (0.0625rem) below, at and above the threshold, then the four reference widths. */
export const SplitContainerWidths = meta.story({
  args: { display: 'split', gap: 'md', align: undefined, className: 'h-60' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 4)' }}>
      {[44.9375, 45, 45.0625, 20, 30, 48, 80].map((rem) => (
        <div key={rem} data-rem={rem} style={{ width: `${rem}rem` }}>
          <LayoutContainer {...args}><Pane name={`Text at ${rem}rem`} /><Pane name={`Source at ${rem}rem`} /></LayoutContainer>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-rem]')) {
      const [first, second] = panes(box) as [DOMRect, DOMRect];
      const beside = Number(box.dataset.rem) >= 45;
      await expect(first.top === second.top, `${box.dataset.rem}rem`).toBe(beside);
      await expect(Math.abs(first.width - second.width)).toBeLessThan(1);
      await expect(Math.abs(first.height - second.height)).toBeLessThan(1);
      await expect(box.getBoundingClientRect().height).toBe(240);
    }
  },
});

function Toggled(args: LayoutContainerProps) {
  const [both, setBoth] = useState(false);
  return (
    <div className="grid w-240 gap-2">
      <Button className="justify-self-start" onPress={() => setBoth(!both)}>{both ? 'Text only' : 'Side by side'}</Button>
      <LayoutContainer {...args}><Pane name="Text" /><Pane name="Source" hidden={!both} /></LayoutContainer>
    </div>
  );
}

/** One pane hidden: the other fills the layout, and keeps its scroll position when the second comes back. */
export const SplitWithHiddenPane = meta.story({
  args: { display: 'split', gap: 'md', align: undefined, className: 'h-60' },
  render: (args) => <Toggled {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const text = canvas.getByRole('region', { name: 'Text' });
    const layout = canvasElement.querySelector('[data-slot="layout-container"]')!.getBoundingClientRect();
    await expect(text.getBoundingClientRect().width).toBe(layout.width);
    text.scrollTop = 100;
    await userEvent.click(canvas.getByRole('button', { name: 'Side by side' }));
    await expect(canvas.getByRole('region', { name: 'Source' }).getBoundingClientRect().top).toBe(text.getBoundingClientRect().top);
    await expect(canvas.getByRole('region', { name: 'Text' })).toBe(text);
    await expect(text.scrollTop).toBe(100);
  },
});
