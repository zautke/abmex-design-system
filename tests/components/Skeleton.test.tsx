// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Skeleton } from '../../packages/ui/src/components/Skeleton';

afterEach(cleanup);
const root = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-slot="skeleton"]')!;

describe('Skeleton', () => {
  it('renders hidden from assistive technology with the token pulse (stops under reduced motion)', () => {
    const el = root(render(<Skeleton className="h-8" />).container);
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.className).toContain('animate-pulse-subtle');
    expect(el.className).toContain('h-8');
  });
  it.each([['default', 'rounded-base'], ['circular', 'rounded-full'], ['text', 'h-4']] as const)('variant %s applies %s', (variant, cls) => {
    const el = root(render(<Skeleton variant={variant} />).container);
    expect(el.className).toContain(cls);
    expect(el.dataset.variant).toBe(variant);
  });
  it('as, unstyled and slotProps work', () => {
    const el = root(render(<Skeleton as="span" unstyled slotProps={{ root: { title: 't' } }} />).container);
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toBe('');
    expect(el.title).toBe('t');
  });
});
