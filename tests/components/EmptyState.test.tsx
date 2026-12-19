// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { EmptyState } from '../../packages/ui/src/components/EmptyState';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);
const slot = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(`[data-slot="${s}"]`);

describe('EmptyState', () => {
  it('renders the donor props as parts', () => {
    const { container } = render(<EmptyState icon={<i>o</i>} title="No files" description="Upload one to start." action={<button>Upload file</button>} />);
    expect(slot(container, 'empty-state')!.className).toContain('text-center');
    expect(screen.getByRole('heading', { level: 3, name: 'No files' }).dataset.slot).toBe('empty-state-title');
    expect(slot(container, 'empty-state-description')!.textContent).toBe('Upload one to start.');
    expect(slot(container, 'empty-state-icon')!.getAttribute('aria-hidden')).toBe('true');
    expect(slot(container, 'empty-state-action')!.contains(screen.getByRole('button', { name: 'Upload file' }))).toBe(true);
  });
  it('omits parts whose prop is absent', () => {
    const { container } = render(<EmptyState title="Empty" />);
    expect(slot(container, 'empty-state-icon')).toBeNull();
    expect(slot(container, 'empty-state-description')).toBeNull();
  });
  it('children compose the parts; Title takes as for heading level', () => {
    render(<EmptyState><EmptyState.Title as="h2">Nothing here</EmptyState.Title></EmptyState>);
    expect(screen.getByRole('heading', { level: 2, name: 'Nothing here' })).toBeTruthy();
  });
  it('as, unstyled and slotProps work', () => {
    const { container } = render(<EmptyState as="section" unstyled slotProps={{ root: { title: 't' } }} title="E" />);
    const root = slot(container, 'empty-state')!;
    expect(root.tagName).toBe('SECTION');
    expect(root.className).toBe('');
    expect(root.title).toBe('t');
    expect(slot(container, 'empty-state-title')!.className).toBe('');
  });
  it('a part outside EmptyState throws', () => {
    expect(() => render(<EmptyState.Title />)).toThrow(OrphanPartError);
  });
});
