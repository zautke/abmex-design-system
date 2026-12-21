// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SendButton } from './index';

afterEach(cleanup);

describe('SendButton (on ui-v2 IconButton)', () => {
  it('is named Send message and calls onSend when pressed', () => {
    const onSend = vi.fn();
    render(<SendButton onSend={onSend} />);
    const button = screen.getByRole('button', { name: 'Send message' });
    expect(button.classList).toContain('abmex-SendButton');
    expect(button.getAttribute('data-slot')).toBe('send-button');
    fireEvent.click(button);
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('disabled: not pressable', () => {
    const onSend = vi.fn();
    render(<SendButton onSend={onSend} disabled />);
    const button = screen.getByRole('button', { name: 'Send message' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onSend).not.toHaveBeenCalled();
  });

  it('passes className and ref to the button', () => {
    let node: HTMLButtonElement | null = null;
    render(<SendButton onSend={() => {}} className="mine" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByRole('button'));
    expect(node!.classList).toContain('mine');
  });
});
