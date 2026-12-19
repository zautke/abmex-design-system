// @vitest-environment jsdom
// Ported from the @abmex/ui v1 contract tests (multi-mount naming, channel
// normalisation, echo suppression), on ABMEX Slider and TextField.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { formatChannelDisplay, normalizeChannelValue } from './channelValue';
import * as entry from './index';
import { ColorSystem } from './index';
import manifest from './ColorSystem.manifest.json';

afterEach(cleanup);

const sliders = (container: HTMLElement) => [...container.querySelectorAll<HTMLInputElement>('input[type="range"]')];
const slider = (container: HTMLElement, name: string) => within(container).getByRole('slider', { name });
const hexOf = (container: HTMLElement) => within(container).getByRole('textbox', { name: 'HEX' }) as HTMLInputElement;

describe('ColorSystem (compound on Slider and TextField, react-colorful, culori)', () => {
  it('exports the component and its recipe; the package root does not re-export it (heavy dependencies behind its subpath)', () => {
    expect(Object.keys(entry).sort()).toEqual(['ColorSystem', 'colorSystemVariants']);
    expect(readFileSync(resolve(process.cwd(), 'packages/ui-v2/src/index.ts'), 'utf8')).not.toMatch(/components\/ColorSystem/);
  });

  it('renders every part with no provider (CF-02, CF-27)', () => {
    const { container } = render(<ColorSystem color="#3366cc" onChange={() => {}} />);
    expectAnatomy(container, manifest, { all: true });
    expect(sliders(container)).toHaveLength(9);
  });

  it('two mounts have disjoint slider names and distinct hex id and name', () => {
    const a = render(<ColorSystem color="#3366cc" onChange={() => {}} />);
    const b = render(<ColorSystem color="#3366cc" onChange={() => {}} />);
    const namesA = sliders(a.container).map((el) => el.name);
    const namesB = sliders(b.container).map((el) => el.name);
    expect(new Set(namesA).size).toBe(9);
    expect(namesA.filter((n) => namesB.includes(n))).toEqual([]);
    expect(namesA.some((n) => n.endsWith('-rgb-r'))).toBe(true);
    expect(namesA.some((n) => n.endsWith('-oklch-l'))).toBe(true);
    expect(hexOf(a.container).id).not.toBe(hexOf(b.container).id);
    expect(hexOf(a.container).name).not.toBe(hexOf(b.container).name);
  });

  it('every slider has a group-scoped name (HSL Hue and OKLCH Hue differ); the picker is a labelled group', () => {
    const { container } = render(<ColorSystem color="#3366cc" onChange={() => {}} />);
    // getByRole throws unless exactly one slider has the name, so nine passes mean nine distinct names.
    for (const group of ['RGB Red', 'RGB Green', 'RGB Blue', 'HSL Hue', 'HSL Saturation', 'HSL Lightness', 'OKLCH Lightness', 'OKLCH Chroma', 'OKLCH Hue']) slider(container, group);
    within(container).getByRole('group', { name: 'Color picker' });
    // Units in the screen-reader readout match the visual meaning.
    expect(slider(container, 'HSL Saturation').getAttribute('aria-valuetext')).toMatch(/%$/);
    expect(slider(container, 'OKLCH Hue').getAttribute('aria-valuetext')).toMatch(/deg$/);
  });

  it('unparseable colour falls back to black; out-of-gamut values stay inside every slider bound; no signed zero', () => {
    const black = render(<ColorSystem color="not-a-color" onChange={() => {}} />);
    expect(hexOf(black.container).value).toBe('#000000');
    cleanup();
    const { container } = render(<ColorSystem color="oklch(0.9 0.4 30)" onChange={() => {}} />);
    for (const el of sliders(container)) {
      expect(Number(el.value)).toBeGreaterThanOrEqual(Number(el.min));
      expect(Number(el.value)).toBeLessThanOrEqual(Number(el.max));
      expect(el.getAttribute('aria-valuetext') ?? '').not.toMatch(/^-0/);
    }
  });

  it('keyboard: arrow keys on a channel emit an oklch() string', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<ColorSystem color="oklch(50% 0.1 200)" onChange={onChange} />);
    slider(container, 'OKLCH Lightness').focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('oklch(51% 0.1 200)');
  });

  it('typing a hex value emits; a partial value is kept as typed without emitting', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<ColorSystem color="#000000" onChange={onChange} />);
    const hex = hexOf(container);
    await user.clear(hex);
    await user.type(hex, '#ff');
    expect(hex.value).toBe('#ff');
    await user.type(hex, '0000');
    expect(onChange).toHaveBeenLastCalledWith(expect.stringMatching(/^oklch\(62\.\d+% 0\.25\d* 29\.\d+\)$/));
  });

  it('ignores late in-flight echoes of its own emissions', () => {
    const seen: string[] = [];
    const { container, rerender } = render(<ColorSystem color="oklch(50% 0.1 200)" onChange={(c) => seen.push(c)} />);
    const l = sliders(container).find((el) => el.name.endsWith('-oklch-l'))!;
    fireEvent.change(l, { target: { value: '60' } });
    fireEvent.change(l, { target: { value: '70' } });
    expect(seen).toHaveLength(2);
    rerender(<ColorSystem color={seen[0]!} onChange={() => {}} />);
    expect(l.value).toBe('70');
  });

  it('applies an external value equal to an earlier emission once the parent caught up (A, B, A, C, then reset to A)', () => {
    const seen: string[] = [];
    const { container, rerender } = render(<ColorSystem color="#000000" onChange={(c) => seen.push(c)} />);
    for (const value of ['#ff0000', '#00ff00', '#ff0000', '#0000ff']) fireEvent.change(hexOf(container), { target: { value } });
    const [, , a, c] = seen;
    rerender(<ColorSystem color={c!} onChange={() => {}} />);
    rerender(<ColorSystem color={a!} onChange={() => {}} />);
    expect(hexOf(container).value).toBe('#ff0000');
  });

  it('unstyled drops ABMEX token classes on every part and composed component', () => {
    const { container } = render(<ColorSystem color="#3366cc" onChange={() => {}} unstyled />);
    for (const el of container.querySelectorAll('[data-slot]')) {
      expect([...el.classList].every((cls) => cls.startsWith('abmex-')), el.getAttribute('data-slot')!).toBe(true);
    }
  });
});

describe('channel value helpers', () => {
  it('normalizeChannelValue: passes, clamps, guards NaN and Infinity, and normalises -0', () => {
    expect(normalizeChannelValue(128, 0, 255)).toBe(128);
    expect(normalizeChannelValue(337, 0, 255)).toBe(255);
    expect(normalizeChannelValue(-115, 0, 255)).toBe(0);
    expect(Object.is(normalizeChannelValue(-0, 0, 255), -0)).toBe(false);
    expect(normalizeChannelValue(Number.NaN, 5, 100)).toBe(5);
    expect(normalizeChannelValue(Number.POSITIVE_INFINITY, 7, 100)).toBe(7);
    expect(Object.is(normalizeChannelValue(Number.NaN, -0, 100), -0)).toBe(false);
  });

  it('formatChannelDisplay: integers bare, fractions to 2 places, no "-0.00"', () => {
    expect(formatChannelDisplay(255)).toBe('255');
    expect(formatChannelDisplay(0.125)).toBe('0.13');
    expect(formatChannelDisplay(-0.001)).toBe('0.00');
    expect(formatChannelDisplay(-0.04)).toBe('-0.04');
  });
});
