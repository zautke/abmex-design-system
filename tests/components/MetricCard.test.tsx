// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MetricCard } from '../../packages/ui/src/components/MetricCard';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);
const slot = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(`[data-slot="${s}"]`);

describe('MetricCard', () => {
  it('renders the donor props as parts on a Card', () => {
    const { container } = render(<MetricCard label="Revenue" value="$12k" trend={4.5} trendDirection="up" icon={<i>$</i>} />);
    const root = slot(container, 'metric-card')!;
    expect(root.className).toContain('bg-surface');
    expect(slot(container, 'metric-card-label')!.textContent).toBe('Revenue');
    expect(slot(container, 'metric-card-value')!.textContent).toBe('$12k');
    expect(slot(container, 'metric-card-trend')!.textContent).toBe('↑ +4.5%');
    expect(slot(container, 'metric-card-icon')!.getAttribute('aria-hidden')).toBe('true');
  });
  it.each([['up', 'text-success', '↑ +3%', 3], ['down', 'text-danger', '↓ -3%', -3], ['neutral', 'text-fg-muted', '0%', 0]] as const)(
    'trendDirection %s applies %s', (direction, cls, text, trend) => {
      const trendEl = slot(render(<MetricCard label="L" value={1} trend={trend} trendDirection={direction} />).container, 'metric-card-trend')!;
      expect(trendEl.className).toContain(cls);
      expect(trendEl.dataset.direction).toBe(direction);
      expect(trendEl.textContent).toBe(text);
    });
  it('children compose the parts directly', () => {
    const { container } = render(<MetricCard><MetricCard.Value>9</MetricCard.Value><MetricCard.Label>Nine</MetricCard.Label></MetricCard>);
    expect([...slot(container, 'metric-card')!.children].map(el => el.getAttribute('data-slot'))).toEqual(['metric-card-value', 'metric-card-label']);
  });
  it('as, unstyled and slotProps reach the card', () => {
    const { container } = render(<MetricCard as="article" unstyled slotProps={{ root: { title: 't' } }} label="L" value={1} />);
    const root = slot(container, 'metric-card')!;
    expect(root.tagName).toBe('ARTICLE');
    expect(root.className).toBe('');
    expect(root.title).toBe('t');
    expect(slot(container, 'metric-card-label')!.className).toBe('');
  });
  it('a part outside MetricCard throws', () => {
    expect(() => render(<MetricCard.Value />)).toThrow(OrphanPartError);
  });
});
