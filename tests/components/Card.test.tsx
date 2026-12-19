// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Card } from '../../packages/ui/src/components/Card';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);

const full = (props: Record<string, unknown> = {}) => (
  <Card {...props}>
    <Card.Header><Card.Title>Plan</Card.Title><Card.Description>Monthly</Card.Description></Card.Header>
    <Card.Content>Body</Card.Content>
    <Card.Footer>Foot</Card.Footer>
  </Card>
);

describe('Card', () => {
  it('renders root and every part with its data-slot', () => {
    const { container } = render(full());
    for (const slot of ['card', 'card-header', 'card-title', 'card-description', 'card-content', 'card-footer']) {
      expect(container.querySelectorAll(`[data-slot="${slot}"]`)).toHaveLength(1);
    }
    expect(screen.getByRole('heading', { level: 3, name: 'Plan' })).toBeTruthy();
    expect(container.querySelector('[data-slot="card"]')!.className).toContain('bg-surface');
  });
  it('as changes the element and keeps the parts', () => {
    const { container } = render(<Card as="article"><Card.Title as="h2">T</Card.Title></Card>);
    expect(container.querySelector('[data-slot="card"]')!.tagName).toBe('ARTICLE');
    expect(screen.getByRole('heading', { level: 2 }).getAttribute('data-slot')).toBe('card-title');
  });
  it('unstyled drops system and engine classes on root and parts, keeps consumer classes', () => {
    const { container } = render(full({ unstyled: true, className: 'mine' }));
    expect(container.querySelector('[data-slot="card"]')!.className).toBe('mine');
    expect(container.querySelector('[data-slot="card-title"]')!.className).toBe('');
  });
  it('slotProps.root reaches the root element, static and as a state callback', () => {
    const { container } = render(<Card slotProps={{ root: { title: 'static' } }}><Card.Content slotProps={{ root: state => ({ title: String(state.unstyled) }) }}>x</Card.Content></Card>);
    expect(container.querySelector('[data-slot="card"]')!.getAttribute('title')).toBe('static');
    expect(container.querySelector('[data-slot="card-content"]')!.getAttribute('title')).toBe('false');
  });
  it('forwards refs to root and parts', () => {
    const root = createRef<HTMLDivElement>();
    const title = createRef<HTMLHeadingElement>();
    render(<Card ref={root}><Card.Title ref={title}>T</Card.Title></Card>);
    expect(root.current?.dataset.slot).toBe('card');
    expect(title.current?.tagName).toBe('H3');
  });
  it('a part outside the root throws OrphanPartError', () => {
    expect(() => render(<Card.Header />)).toThrow(OrphanPartError);
    try { render(<Card.Title />); } catch (error) { expect((error as OrphanPartError).code).toBe('ABMEX_ORPHAN_PART'); }
  });
});
