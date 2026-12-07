// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Separator } from '../../../packages/ui/src/components/display';

afterEach(cleanup);
const root = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-slot="separator"]')!;

describe('Separator', () => {
  it('is decorative by default: no separator role', () => {
    const el = root(render(<Separator />).container);
    expect(el.getAttribute('role')).toBe('none');
    expect(screen.queryByRole('separator')).toBeNull();
  });
  it('decorative={false} exposes a separator with its orientation', () => {
    render(<Separator decorative={false} orientation="vertical" />);
    expect(screen.getByRole('separator').getAttribute('aria-orientation')).toBe('vertical');
  });
  it.each([['horizontal', 'h-px'], ['vertical', 'w-px']] as const)('orientation %s applies %s', (orientation, cls) => {
    const el = root(render(<Separator orientation={orientation} />).container);
    expect(el.className).toContain(cls);
    expect(el.dataset.orientation).toBe(orientation);
  });
  it('renders hr when horizontal and div when vertical', () => {
    expect(root(render(<Separator />).container).tagName).toBe('HR');
    cleanup();
    expect(root(render(<Separator orientation="vertical" />).container).tagName).toBe('DIV');
  });
  it('as, unstyled and slotProps work', () => {
    const el = root(render(<Separator as="div" unstyled slotProps={{ root: { title: 't' } }} />).container);
    expect(el.tagName).toBe('DIV');
    expect(el.className).toBe('');
    expect(el.title).toBe('t');
  });
});
