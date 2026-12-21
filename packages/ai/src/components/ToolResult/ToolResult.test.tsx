// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ToolResult } from './index';

afterEach(cleanup);

describe('ToolResult (on ui-v2 Disclosure)', () => {
  it('is collapsed by default and the summary button opens the output', () => {
    const { container } = render(<ToolResult summary="Searched notes">3 matches</ToolResult>);
    const button = screen.getByRole('button', { name: 'Searched notes' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(container.firstElementChild!.classList).toContain('abmex-ToolResult');
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('3 matches').textContent).toBe('3 matches');
  });

  it('open starts it open, follows the prop, and onExpandedChange reports toggles', () => {
    const onExpandedChange = vi.fn();
    const { rerender } = render(<ToolResult summary="Ran" open onExpandedChange={onExpandedChange}>out</ToolResult>);
    const button = screen.getByRole('button', { name: 'Ran' });
    expect(button.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(button);
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    rerender(<ToolResult summary="Ran" open={false} onExpandedChange={onExpandedChange}>out</ToolResult>);
    rerender(<ToolResult summary="Ran" open onExpandedChange={onExpandedChange}>out</ToolResult>);
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('passes className, DOM attributes, summaryProps and ref', () => {
    let node: HTMLDivElement | null = null;
    render(<ToolResult summary="S" className="mine" data-testid="tr" summaryProps={{ 'aria-label': 'Tool output' }} ref={(el) => { node = el; }}>x</ToolResult>);
    expect(node!.getAttribute('data-testid')).toBe('tr');
    expect(node!.getAttribute('data-slot')).toBe('tool-result');
    expect(node!.classList).toContain('mine');
    expect(screen.getByRole('button', { name: 'Tool output' })).toBeTruthy();
  });
});
