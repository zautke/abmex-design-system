// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ModelBadgeRow } from './index';

afterEach(cleanup);

describe('ModelBadgeRow', () => {
  it('shows the label as a list item inside a list', () => {
    render(<ul><ModelBadgeRow label="model-a" /></ul>);
    const item = screen.getByRole('listitem');
    expect(item.textContent).toBe('model-a');
    expect(item.classList[0]).toBe('abmex-ModelBadgeRow');
    expect(item.getAttribute('data-slot')).toBe('model-badge-row');
  });

  it('the rule beside the label is decorative', () => {
    const { container } = render(<ul><ModelBadgeRow label="model-a" /></ul>);
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLLIElement | null = null;
    render(<ul><ModelBadgeRow label="x" className="mine" id="row" ref={(el) => { node = el; }} /></ul>);
    expect(node).toBe(screen.getByRole('listitem'));
    expect(node!.id).toBe('row');
    expect(node!.classList).toContain('mine');
  });
});
