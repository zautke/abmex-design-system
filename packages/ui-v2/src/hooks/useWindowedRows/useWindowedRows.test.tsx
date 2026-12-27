// @vitest-environment jsdom
// Placing and anchoring need real layout: they are tested in the browser by the play functions of
// useWindowedRows.stories.tsx. Here: the arithmetic, and what is rendered before there is a layout.
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { RowSizes } from './rowSizes';
import { useWindowedRows, type WindowedItem } from './index';

afterEach(cleanup);

describe('RowSizes', () => {
  const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  it('offsets, total and the row at an offset agree with adding the heights up, after many changes', () => {
    for (const count of [1, 2, 7, 64, 65, 1000]) for (const gap of [0, 8]) {
      const next = random(count + gap + 1);
      const heights = Array.from({ length: count }, () => Math.round(next() * 100) + 1);
      const sizes = new RowSizes(heights.map((_, i) => i), (_, i) => heights[i]!);
      sizes.gap = gap;
      for (let i = 0; i < 50; i += 1) {
        const row = Math.floor(next() * count);
        heights[row] = Math.round(next() * 3000);
        sizes.set(row, heights[row]!);
      }
      const starts: number[] = [];
      let sum = 0;
      for (const height of heights) { starts.push(sum); sum += height + gap; }
      expect(starts.map((_, i) => sizes.offset(i))).toEqual(starts);
      expect(sizes.total).toBe(sum - gap);
      for (let i = 0; i < 50; i += 1) {
        const offset = next() * sum;
        expect(sizes.at(offset)).toBe(starts.filter((start) => start <= offset).length - 1);
      }
      expect([sizes.at(-10), sizes.at(sum + 10)]).toEqual([0, count - 1]);
    }
  });

  it('an empty list', () => {
    const sizes = new RowSizes([], () => 10);
    expect([sizes.total, sizes.at(0), sizes.offset(0)]).toEqual([0, 0, 0]);
  });
});

describe('useWindowedRows before layout', () => {
  let items: WindowedItem[] = [];
  function List({ keys }: { keys: readonly string[] }) {
    const list = useWindowedRows<HTMLUListElement>({ keys, estimateSize: 100, overscan: 200 });
    items = list.items;
    return <ul {...list.scrollerProps}>{list.items.map((item) => <li key={item.key}>{item.type === 'row' ? item.key : ''}</li>)}</ul>;
  }
  const keys = (n: number, prefix = 'k') => Array.from({ length: n }, (_, i) => `${prefix}${i}`);

  it('mounts the end of the list, and one space for the rest', () => {
    render(<List keys={keys(1000)} />);
    expect(items[0]).toEqual({ type: 'space', key: 'space-start', size: 100_000 - 100 * (items.length - 1) });
    expect(items.at(-1)).toEqual({ type: 'row', key: 'k999', index: 999 });
    expect(items.length).toBeLessThan(15);
  });

  it('a short list has no space; an empty one renders nothing; a new list opens at its end', () => {
    const { rerender } = render(<List keys={keys(3)} />);
    expect(items.map((item) => item.key)).toEqual(['k0', 'k1', 'k2']);
    rerender(<List keys={[]} />);
    expect(items).toEqual([]);
    rerender(<List keys={keys(500, 'other')} />);
    expect(items.at(-1)!.key).toBe('other499');
  });
});
