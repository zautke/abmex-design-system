import { useMemo, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../../components/Button/Button';
import { Text } from '../../components/Text/Text';
import { useWindowedRows } from './index';

/** Uneven rows, so that no estimate is right. */
const linesOf = (id: number) => 1 + (Math.abs(id * 7) % 5);

function WindowedDemo({ count, estimateSize, overscan }: { count: number; estimateSize: number; overscan: number }) {
  const [ids, setIds] = useState(() => Array.from({ length: count }, (_, i) => i));
  const [grown, setGrown] = useState<Record<number, number>>({});
  const [hidden, setHidden] = useState(false);
  const { scrollerProps, items, atEnd, scrollToEnd } = useWindowedRows<HTMLUListElement>({ keys: ids, estimateSize, overscan });
  const grow = (id: number) => setGrown((now) => ({ ...now, [id]: (now[id] ?? 0) + 3 }));
  const mounted = useMemo(() => items.filter((item) => item.type === 'row').length, [items]);
  return (
    <div className="grid w-120 max-w-full gap-2 text-sm">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onPress={() => setIds((now) => [...Array.from({ length: 5 }, (_, i) => now[0]! - 5 + i), ...now])}>Add 5 above</Button>
        <Button size="sm" variant="outline" onPress={() => setIds((now) => [...now, now.at(-1)! + 1])}>Add 1 below</Button>
        <Button size="sm" variant="outline" onPress={() => grow(ids.at(-1)!)}>Grow the last</Button>
        <Button size="sm" variant="outline" onPress={() => setHidden(!hidden)}>{hidden ? 'Show' : 'Hide'}</Button>
        <Button size="sm" variant="outline" isDisabled={atEnd} onPress={scrollToEnd}>To the end</Button>
      </div>
      <ul {...scrollerProps} hidden={hidden} aria-label="Records" tabIndex={0} className="flex h-96 flex-col gap-2 overflow-y-auto rounded-base border border-border p-3 *:shrink-0">
        {items.map((item) => item.type === 'space' ? <li key={item.key} role="presentation" aria-hidden style={{ height: item.size }} /> : (
          <li key={item.key} data-id={item.key} aria-posinset={item.index + 1} aria-setsize={ids.length} className="rounded-base bg-surface-2 px-3 py-2 text-fg">
            <Button size="sm" variant="ghost" onPress={() => grow(Number(item.key))}>Record {String(item.key)}</Button>
            {Array.from({ length: linesOf(Number(item.key)) + (grown[Number(item.key)] ?? 0) }, (_, i) => <p key={i}>Line {i + 1}</p>)}
          </li>
        ))}
      </ul>
      <Text role="status" size="sm" tone="muted">{mounted} of {ids.length} rows mounted · {atEnd ? 'at the end' : 'reading'}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useWindowedRows',
  args: { count: 10_000, estimateSize: 90, overscan: 800 },
  argTypes: { count: { control: { type: 'number' } }, estimateSize: { control: { type: 'number' } }, overscan: { control: { type: 'number' } } },
  parameters: {
    docs: {
      description: {
        component: `**useWindowedRows** keeps a scrolling list fast at any length: only the rows near the viewport are mounted. Rows may have any height. While the reader is at the end, the list stays there as the last row grows or rows are added; anywhere else, what they are reading holds still when rows above it change.

Spread \`scrollerProps\` on the scrolling element, and render \`items\` as its only children: a row, or a space as high as \`size\`. Lay them out as a block or a flex column; the padding and row gap are read from the element's style. Give rows \`aria-posinset\` and \`aria-setsize\` in a \`list\`, because most rows are not in the page.

An ABMEX hook. React Aria's Virtualizer works inside its collection components only, whose roles do not suit a log or a list of text (principle 6).

\`\`\`tsx
const { scrollerProps, items, atEnd, scrollToEnd } = useWindowedRows<HTMLUListElement>({ keys, estimateSize: 90 });
<ul {...scrollerProps} className="flex h-96 flex-col gap-2 overflow-y-auto">
  {items.map((item) => item.type === 'space'
    ? <li key={item.key} role="presentation" aria-hidden style={{ height: item.size }} />
    : <Row key={item.key} record={records[item.index]} />)}
</ul>
\`\`\``,
      },
    },
  },
  render: (args: { count: number; estimateSize: number; overscan: number }) => <WindowedDemo {...args} />,
});

export const Default = meta.story({});

const frame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** Each promise of the hook, checked in a browser: windowing, following the end, holding the reader's place, focus and hiding. */
export const Behaviour = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvasElement.querySelector('ul')!;
    const press = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    const row = (id: number) => list.querySelector<HTMLElement>(`[data-id="${id}"]`);
    const fromEnd = () => list.scrollHeight - list.clientHeight - list.scrollTop;
    const top = (el: HTMLElement) => el.getBoundingClientRect().top - list.getBoundingClientRect().top;
    const firstVisible = () => [...list.querySelectorAll<HTMLElement>('[data-id]')].find((el) => el.getBoundingClientRect().bottom > list.getBoundingClientRect().top)!;
    const errors: string[] = [];
    const onError = (event: ErrorEvent) => errors.push(event.message);
    window.addEventListener('error', onError);
    try {
      // Opens at the end, with a small part of 10,000 rows mounted.
      await expect(row(9999)).not.toBeNull();
      await expect(fromEnd()).toBeLessThan(1);
      await expect(list.children.length).toBeLessThan(80);

      // At the end: follows a new row and a growing one.
      await press('Add 1 below');
      await expect(row(10_000)).not.toBeNull();
      await expect(fromEnd()).toBeLessThan(1);
      await press('Grow the last');
      await expect(fromEnd()).toBeLessThan(1);

      // Reading in the middle, where nothing has been measured.
      list.scrollTop = list.scrollHeight / 2;
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('reading'));
      await frame();
      const reading = firstVisible();
      const id = Number(reading.dataset.id);
      const place = top(reading);
      await press('Add 5 above');
      await press('Add 1 below');
      await press('Grow the last');
      await frame();
      await expect(row(id)).toBe(reading);
      await expect(Math.abs(top(reading) - place)).toBeLessThan(1);

      // A mounted row above the viewport grows: the reading place does not move.
      within(row(id - 2)!).getByRole('button').click();
      await frame();
      await expect(Math.abs(top(reading) - place)).toBeLessThan(1);

      // Scrolling up through rows of unknown height moves by what the reader asked for.
      for (let i = 0; i < 10; i += 1) {
        const seen = firstVisible();
        const before = top(seen);
        list.scrollTop -= 150;
        await frame();
        await expect(Math.abs(top(seen) - before - 150)).toBeLessThan(2);
      }

      // Hidden and shown again: the same place.
      const kept = firstVisible();
      const keptAt = top(kept);
      await press('Hide');
      await frame();
      await press('Show');
      await frame();
      await expect(Math.abs(top(row(Number(kept.dataset.id))!) - keptAt)).toBeLessThan(1);

      // The focused row stays mounted when it scrolls far away.
      const focused = within(kept).getByRole('button');
      focused.focus({ preventScroll: true });
      list.scrollTop = 0;
      await waitFor(() => expect(row(-5)).not.toBeNull());
      await expect(focused).toHaveFocus();
      await expect(focused.isConnected).toBe(true);

      // Back to the end, and following again.
      await press('To the end');
      await waitFor(() => expect(fromEnd()).toBeLessThan(1));
      await press('Add 1 below');
      await expect(fromEnd()).toBeLessThan(1);
      await expect(errors).toEqual([]);
    } finally {
      window.removeEventListener('error', onError);
    }
  },
});

/** Ten thousand rows, scrolled end to end in 100 jumps; the console holds the time of the slowest one. */
export const Timing = meta.story({
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('ul')!;
    const times: number[] = [];
    for (let i = 100; i >= 0; i -= 1) {
      const start = performance.now();
      list.scrollTop = ((list.scrollHeight - list.clientHeight) * i) / 100;
      list.dispatchEvent(new Event('scroll'));
      await Promise.resolve();
      list.getBoundingClientRect();
      times.push(performance.now() - start);
      await frame();
    }
    times.sort((a, b) => a - b);
    console.info(`useWindowedRows, 10,000 rows, 101 jumps: median ${times[50]!.toFixed(1)} ms, slowest ${times.at(-1)!.toFixed(1)} ms, ${list.children.length} elements mounted`);
    await expect(list.children.length).toBeLessThan(80);
  },
});
