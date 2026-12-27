// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StopButton } from './index';

afterEach(cleanup);

describe('StopButton (on ui-v2 IconButton)', () => {
  it('is named Stop generation, wears the danger colours and calls onStop', () => {
    const onStop = vi.fn();
    render(<StopButton onStop={onStop} />);
    const button = screen.getByRole('button', { name: 'Stop generation' });
    expect(button.classList).toContain('abmex-StopButton');
    expect(button.classList).toContain('bg-danger');
    expect(button.classList).not.toContain('bg-primary');
    fireEvent.click(button);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('disabled: not pressable', () => {
    const onStop = vi.fn();
    render(<StopButton onStop={onStop} disabled />);
    const button = screen.getByRole('button', { name: 'Stop generation' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onStop).not.toHaveBeenCalled();
  });

  it('passes className and ref to the button', () => {
    let node: HTMLButtonElement | null = null;
    render(<StopButton onStop={() => {}} className="mine" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByRole('button'));
    expect(node!.classList).toContain('mine');
  });
});
