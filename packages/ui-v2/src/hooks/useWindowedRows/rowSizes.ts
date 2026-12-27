import type { Key } from 'react';

/**
 * The heights of a list's rows, with their running total. A Fenwick tree: changing one height and finding the row at
 * an offset are both O(log n), so measuring a row does not touch the others. Building it is O(n), once per change of keys.
 */
export class RowSizes {
  readonly index = new Map<Key, number>();
  private readonly sizes: Float64Array;
  private readonly tree: Float64Array;
  /** Space between two rows. */
  gap = 0;

  constructor(readonly keys: readonly Key[], sizeOf: (key: Key, index: number) => number) {
    const n = keys.length;
    this.sizes = new Float64Array(n);
    this.tree = new Float64Array(n + 1);
    for (let i = 0; i < n; i += 1) {
      const key = keys[i]!;
      this.index.set(key, i);
      this.sizes[i] = sizeOf(key, i);
      this.tree[i + 1]! += this.sizes[i]!;
      const parent = i + 1 + ((i + 1) & -(i + 1));
      if (parent <= n) this.tree[parent]! += this.tree[i + 1]!;
    }
  }

  get count() {
    return this.keys.length;
  }

  set(index: number, size: number) {
    const change = size - this.sizes[index]!;
    if (!change) return;
    this.sizes[index] = size;
    for (let i = index + 1; i <= this.count; i += i & -i) this.tree[i]! += change;
  }

  /** Where row `index` starts, from the top of the first row; `count` gives the end of the last row plus one gap. */
  offset(index: number): number {
    let sum = index * this.gap;
    for (let i = index; i > 0; i -= i & -i) sum += this.tree[i]!;
    return sum;
  }

  /** The height of all rows and the gaps between them. */
  get total(): number {
    return this.count ? this.offset(this.count) - this.gap : 0;
  }

  /** The row that covers `offset`, or the nearest one. */
  at(offset: number): number {
    let row = 0;
    let rest = offset;
    for (let step = 2 ** Math.floor(Math.log2(this.count || 1)); step >= 1; step /= 2) {
      if (row + step > this.count) continue;
      const size = this.tree[row + step]! + step * this.gap;
      if (size <= rest) {
        row += step;
        rest -= size;
      }
    }
    return Math.min(row, Math.max(this.count - 1, 0));
  }
}
