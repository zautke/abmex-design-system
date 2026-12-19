// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { TagGroup } from '../../packages/ui/src/components/TagGroup';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);
// jsdom has no CSS.escape; React Aria uses it to find the focused row.
globalThis.CSS ??= { escape: (value: string) => value } as typeof CSS;
const slots = (c: HTMLElement, s: string) => c.querySelectorAll<HTMLElement>(`[data-slot="${s}"]`);

describe('TagGroup', () => {
  it('renders the tags shorthand as a named grid of tags with parts', () => {
    const { container } = render(<TagGroup aria-label="Topics" tags={[{ label: 'React', icon: <i>r</i> }, { label: 'Aria' }]} />);
    expect(screen.getByRole('grid', { name: 'Topics' })).toBe(slots(container, 'tag-group-list')[0]);
    expect(slots(container, 'tag-group')).toHaveLength(1);
    expect(slots(container, 'tag-group-tag')).toHaveLength(2);
    expect(slots(container, 'tag-group-icon')[0].getAttribute('aria-hidden')).toBe('true');
    expect(screen.getAllByRole('row').map(row => row.textContent)).toEqual(['rReact', 'Aria']);
  });
  it('arrow keys move focus between tags and the group keeps one tab stop', async () => {
    render(<><TagGroup aria-label="Topics"><TagGroup.List><TagGroup.Tag id="a">A</TagGroup.Tag><TagGroup.Tag id="b">B</TagGroup.Tag></TagGroup.List></TagGroup><button>after</button></>);
    const [a, b] = screen.getAllByRole('row');
    act(() => a.focus());
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(b);
    expect(b.tabIndex).toBe(0);
    expect(a.tabIndex).toBe(-1);
  });
  it('as, unstyled and slotProps work', () => {
    const { container } = render(<TagGroup as="section" aria-label="T" unstyled slotProps={{ root: { title: 't' } }} tags={[{ label: 'x' }]} />);
    const root = slots(container, 'tag-group')[0];
    expect(root.tagName).toBe('SECTION');
    expect(root.className).toBe('');
    expect(root.title).toBe('t');
    expect(slots(container, 'tag-group-tag')[0].className).toBe('');
  });
  it('a part outside TagGroup throws', () => {
    expect(() => render(<TagGroup.List />)).toThrow(OrphanPartError);
  });
});
