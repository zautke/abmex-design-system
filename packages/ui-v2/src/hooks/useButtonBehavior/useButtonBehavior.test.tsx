// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { useButtonBehavior, type ButtonBehaviorInput } from './index';

afterEach(cleanup);

function Custom(input: ButtonBehaviorInput) {
  const ref = useRef<HTMLDivElement>(null);
  return <div ref={ref} {...useButtonBehavior(input, ref)}>Run</div>;
}

function NativeButton(input: ButtonBehaviorInput) {
  const ref = useRef<HTMLButtonElement>(null);
  return <button ref={ref} {...useButtonBehavior(input, ref)}>Run</button>;
}

function NativeLink(input: ButtonBehaviorInput) {
  const ref = useRef<HTMLAnchorElement>(null);
  return <a ref={ref} href="#run" {...useButtonBehavior(input, ref)}>Run</a>;
}

describe('useButtonBehavior (thin wrapper over React Aria useButton and useLink)', () => {
  it('custom: gives the element button semantics; click, Enter and Space each act once', async () => {
    const onAction = vi.fn();
    render(<Custom disabled={false} semantics="custom" onAction={onAction} />);
    const el = screen.getByRole('button', { name: 'Run' });
    expect(el.tabIndex).toBe(0);
    await userEvent.click(el);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onAction.mock.calls.map(([e]) => e.pointerType)).toEqual(['mouse', 'keyboard', 'keyboard']);
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it('disabled: no action, aria-disabled, and no tab stop', async () => {
    const onAction = vi.fn();
    render(<Custom disabled semantics="custom" onAction={onAction} />);
    const el = screen.getByRole('button', { name: 'Run' });
    expect(el.getAttribute('aria-disabled')).toBe('true');
    expect(el.hasAttribute('tabindex')).toBe(false);
    await userEvent.click(el);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('button: a native button gets type="button" and the native disabled attribute', async () => {
    const onAction = vi.fn();
    const { rerender } = render(<NativeButton disabled={false} semantics="button" onAction={onAction} />);
    const el = screen.getByRole('button', { name: 'Run' });
    expect(el.getAttribute('type')).toBe('button');
    await userEvent.click(el);
    expect(onAction).toHaveBeenCalledTimes(1);
    rerender(<NativeButton disabled semantics="button" onAction={onAction} />);
    expect((el as HTMLButtonElement).disabled).toBe(true);
  });

  it('link: a native link keeps its link role and acts on click and Enter', async () => {
    const onAction = vi.fn();
    render(<NativeLink disabled={false} semantics="link" onAction={onAction} />);
    const el = screen.getByRole('link', { name: 'Run' });
    await userEvent.click(el);
    await userEvent.keyboard('{Enter}');
    expect(onAction).toHaveBeenCalledTimes(2);
  });
});
