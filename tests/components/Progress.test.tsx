// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Progress } from '../../packages/ui/src/components/Progress';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);
const slot = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(`[data-slot="${s}"]`)!;

describe('Progress', () => {
  it('renders a named progressbar with default track and fill parts', () => {
    const { container } = render(<Progress aria-label="Upload" value={40} />);
    const bar = screen.getByRole('progressbar', { name: 'Upload' });
    expect(bar).toBe(slot(container, 'progress'));
    expect(bar.getAttribute('aria-valuenow')).toBe('40');
    expect(slot(container, 'progress-track')).toBeTruthy();
    expect(slot(container, 'progress-fill').style.width).toBe('40%');
  });
  it('max scales the value', () => {
    const { container } = render(<Progress aria-label="Steps" value={2} max={4} />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuemax')).toBe('4');
    expect(slot(container, 'progress-fill').style.width).toBe('50%');
  });
  it('no value means indeterminate: no width, token animation on the fill', () => {
    const { container } = render(<Progress aria-label="Loading" />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBeNull();
    const fill = slot(container, 'progress-fill');
    expect(fill.style.width).toBe('');
    expect(fill.className).toContain('animate-progress-indeterminate');
    expect(fill.className).not.toContain('duration-base');
  });
  it('determinate fill transitions on the duration token', () => {
    expect(slot(render(<Progress aria-label="U" value={5} />).container, 'progress-fill').className).toContain('duration-base');
  });
  it('custom composition with Value part', () => {
    const { container } = render(<Progress aria-label="Upload" value={25}><Progress.Value /><Progress.Track><Progress.Fill /></Progress.Track></Progress>);
    expect(slot(container, 'progress-value').textContent).toBe('25%');
  });
  it('as, unstyled and slotProps work and keep the progressbar semantics', () => {
    const { container } = render(<Progress as="section" aria-label="U" value={10} unstyled slotProps={{ root: { title: 't' } }} />);
    const root = slot(container, 'progress');
    expect(root.tagName).toBe('SECTION');
    expect(root.getAttribute('role')).toBe('progressbar');
    expect(root.className).toBe('');
    expect(root.title).toBe('t');
    expect(slot(container, 'progress-fill').className).toBe('');
    expect(slot(container, 'progress-fill').style.width).toBe('10%');
  });
  it('a part outside Progress throws', () => {
    expect(() => render(<Progress.Fill />)).toThrow(OrphanPartError);
  });
});
