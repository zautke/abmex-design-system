// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Badge } from '../../packages/ui/src/components/Badge';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);
const slot = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(`[data-slot="${s}"]`)!;

describe('Badge', () => {
  it('renders root, icon and label parts with data-slot', () => {
    const { container } = render(<Badge><Badge.Icon>*</Badge.Icon>New</Badge>);
    expect(slot(container, 'badge').tagName).toBe('SPAN');
    expect(slot(container, 'badge-icon').textContent).toBe('*');
    expect(render(<Badge>Text</Badge>).container.querySelector('[data-slot="badge-label"]')!.textContent).toBe('Text');
    expect(container.querySelector('[data-slot^="chip"]')).toBeNull();
  });
  it.each([
    ['default', 'bg-primary'], ['secondary', 'bg-surface-2'], ['destructive', 'bg-danger'], ['outline', 'border-border'],
  ] as const)('variant %s applies %s', (variant, cls) => {
    const { container } = render(<Badge variant={variant}>x</Badge>);
    expect(slot(container, 'badge').className).toContain(cls);
    expect(slot(container, 'badge').dataset.variant).toBe(variant);
  });
  it('as, unstyled and slotProps work', () => {
    const { container } = render(<Badge as="a" href="#x" unstyled slotProps={{ root: { title: 't' } }} className="c">x</Badge>);
    const root = slot(container, 'badge');
    expect(root.tagName).toBe('A');
    expect(root.className).toBe('c');
    expect(root.title).toBe('t');
  });
  it('Badge.Icon outside Badge throws', () => {
    expect(() => render(<Badge.Icon />)).toThrow(OrphanPartError);
  });
});
