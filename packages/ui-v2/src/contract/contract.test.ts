import { createElement, type HTMLAttributes } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import tokens from '../../../themes/src/phosphor/tokens.json';
import { cn, mergeSlotProps, partOf } from './contract';

describe('cn: the type scale is sizes, not colours', () => {
  it.each(tokens.type.groups.flatMap((group) => group.styles.map((style) => style.name)))('text-%s keeps the colour and replaces the size', (name) => {
    expect(cn('text-xs text-fg', `text-${name}`)).toBe(`text-fg text-${name}`);
  });
});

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

describe('partOf: a preset RAC slot is a default (audit G8)', () => {
  const Probe = (props: { slot?: string | null; className?: unknown }) => createElement('i', { 'data-got': String(props.slot) });
  const Part = partOf(() => ({}), 'Root', 'Close', Probe, { slot: 'close' });
  const got = (props: { slot?: string | null }) => renderToStaticMarkup(createElement(Part, props));

  it('applies the preset when the consumer passes none, and the consumer\'s slot (or null, RAC\'s opt-out) when given', () => {
    expect(got({})).toContain('data-got="close"');
    expect(got({ slot: undefined })).toContain('data-got="close"');
    expect(got({ slot: 'dismiss' })).toContain('data-got="dismiss"');
    expect(got({ slot: null })).toContain('data-got="null"');
  });
});
