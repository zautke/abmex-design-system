// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ContextWindowTracker, type ContextMeterValues } from './index';

afterEach(cleanup);

const meter = (used: number, overrides: Partial<ContextMeterValues> = {}): ContextMeterValues => {
  const window = 200_000;
  const reserved = 8_000;
  const available = Math.max(0, window - used - reserved);
  return { window, baseline: 3_200, used, reserved, available, percentAvailable: (available / window) * 100, estimated: false, ...overrides };
};

describe('ContextWindowTracker', () => {
  it('is a labelled meter reporting the share left, with three segments', () => {
    render(<ContextWindowTracker meter={meter(48_000)} />);
    const el = screen.getByRole('meter', { name: 'Context window remaining' });
    expect(el.getAttribute('aria-valuenow')).toBe('72');
    expect(el.getAttribute('aria-valuetext')).toBe('72% left');
    expect(el.textContent).toBe('72% left');
    expect(el.classList).toContain('abmex-ContextWindowTracker');
    expect(el.getAttribute('title')).toContain('48k of 200k used');
    const widths = ['used', 'reserved', 'available'].map((s) => (el.querySelector(`[data-segment="${s}"]`) as HTMLElement).style.width);
    expect(widths).toEqual(['24%', '4%', '72%']);
  });

  it('tone follows the share left: info, warning at 25% or less, danger at 10% or less', () => {
    const tone = (used: number) => {
      const { unmount } = render(<ContextWindowTracker meter={meter(used)} />);
      const t = screen.getByRole('meter').getAttribute('data-tone');
      unmount();
      return t;
    };
    expect([tone(48_000), tone(144_000), tone(178_000)]).toEqual(['accent', 'warning', 'danger']);
  });

  it('marks an estimate with ~', () => {
    render(<ContextWindowTracker meter={meter(60_000, { estimated: true })} />);
    expect(screen.getByRole('meter').textContent).toBe('~66% left');
  });

  it('no meter, unknown window or unavailable renders Context n/a; className, attributes and ref reach the root', () => {
    let node: HTMLDivElement | null = null;
    const { rerender } = render(<ContextWindowTracker meter={null} className="mine" id="cw" ref={(el) => { node = el; }} />);
    expect(node!.textContent).toBe('Context n/a');
    expect(node!.id).toBe('cw');
    expect(node!.classList).toContain('mine');
    rerender(<ContextWindowTracker meter={meter(10_000, { window: undefined })} />);
    expect(screen.queryByRole('meter')).toBeNull();
    rerender(<ContextWindowTracker meter={meter(10_000)} unavailable />);
    expect(screen.getByText('Context n/a')).toBeTruthy();
  });
});
