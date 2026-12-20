// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MessageViewToggle } from './index';

afterEach(cleanup);

describe('MessageViewToggle (on ui-v2 ToggleButtonGroup)', () => {
  it('is a labelled group with the current mode pressed', () => {
    render(<MessageViewToggle mode="json" onChange={() => {}} />);
    expect(screen.getByRole('radiogroup', { name: 'Message view' }).classList).toContain('abmex-MessageViewToggle');
    const json = screen.getByRole('radio', { name: 'JSON' });
    expect(json.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: 'Text' }).getAttribute('aria-checked')).toBe('false');
  });

  it('reports the clicked mode', () => {
    const onChange = vi.fn();
    const { rerender } = render(<MessageViewToggle mode="text" onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'JSON' }));
    expect(onChange).toHaveBeenLastCalledWith('json');
    rerender(<MessageViewToggle mode="json" onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Text' }));
    expect(onChange).toHaveBeenLastCalledWith('text');
  });

  it('passes className and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    render(<MessageViewToggle mode="text" onChange={() => {}} className="mine" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByRole('radiogroup', { name: 'Message view' }));
    expect(node!.classList).toContain('mine');
  });
});
