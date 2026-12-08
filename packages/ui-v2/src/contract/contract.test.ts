import type { HTMLAttributes } from 'react';
import { describe, expect, it } from 'vitest';
import { mergeSlotProps } from './contract';

describe('mergeSlotProps (OD-2, MUI model)', () => {
  const own: HTMLAttributes<HTMLSpanElement> = { className: 'h-4 text-fg', style: { opacity: 1, color: 'red' }, title: 'own', role: 'img' };

  it('returns the component props unchanged without slotProps', () => {
    expect(mergeSlotProps(own, undefined, {})).toEqual(own);
  });

  it('slotProps wins except className and style, which merge with the consumer winning', () => {
    const slot: HTMLAttributes<HTMLSpanElement> = { className: 'h-6 mine', style: { opacity: 0 }, title: 'consumer' };
    const merged = mergeSlotProps(own, slot, {});
    expect(merged.title).toBe('consumer');
    expect(merged.role).toBe('img');
    expect(merged.className).toBe('text-fg h-6 mine');
    expect(merged.style).toEqual({ opacity: 0, color: 'red' });
  });

  it('accepts a function of render state', () => {
    const slot = ({ isSelected }: { isSelected: boolean }): HTMLAttributes<HTMLSpanElement> => ({ title: isSelected ? 'on' : 'off' });
    const merged = mergeSlotProps(own, slot, { isSelected: true });
    expect(merged.title).toBe('on');
  });
});
