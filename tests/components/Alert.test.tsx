// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Alert } from '../../packages/ui/src/components/Alert';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);
const slot = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(`[data-slot="${s}"]`)!;
const full = (props: Record<string, unknown> = {}) => (
  <Alert {...props}><Alert.Icon /><Alert.Content><Alert.Title>Saved</Alert.Title><Alert.Description>All changes kept.</Alert.Description></Alert.Content></Alert>
);

describe('Alert', () => {
  it('renders with role alert and every part carries data-slot', () => {
    const { container } = render(full());
    expect(screen.getByRole('alert')).toBe(slot(container, 'alert'));
    for (const s of ['alert-icon', 'alert-content', 'alert-title', 'alert-description']) expect(slot(container, s)).toBeTruthy();
    expect(slot(container, 'alert-icon').querySelector('svg')).toBeTruthy();
  });
  it.each([
    ['default', 'bg-surface'], ['info', 'bg-info-soft'], ['success', 'bg-success-soft'], ['warning', 'bg-warning-soft'], ['destructive', 'bg-danger-soft'],
  ] as const)('variant %s applies %s', (variant, cls) => {
    const { container } = render(full({ variant }));
    expect(slot(container, 'alert').className).toContain(cls);
    expect(slot(container, 'alert').dataset.variant).toBe(variant);
  });
  it('Icon children replace the status icon', () => {
    const { container } = render(<Alert><Alert.Icon><b>!</b></Alert.Icon></Alert>);
    expect(slot(container, 'alert-icon').innerHTML).toBe('<b>!</b>');
  });
  it('as, unstyled and slotProps work; role can be overridden', () => {
    const { container } = render(full({ as: 'section', unstyled: true, role: 'status', slotProps: { root: { title: 't' } } }));
    const root = slot(container, 'alert');
    expect(root.tagName).toBe('SECTION');
    expect(root.className).toBe('');
    expect(root.getAttribute('role')).toBe('status');
    expect(root.title).toBe('t');
    expect(slot(container, 'alert-title').className).toBe('');
  });
  it('a part outside Alert throws', () => {
    expect(() => render(<Alert.Title />)).toThrow(OrphanPartError);
  });
});
