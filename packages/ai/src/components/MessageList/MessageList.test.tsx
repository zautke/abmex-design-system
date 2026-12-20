// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MessageList } from './index';

const scrollTo = vi.fn();
beforeEach(() => {
  scrollTo.mockClear();
  // jsdom has no Element.scrollTo.
  HTMLElement.prototype.scrollTo = scrollTo as unknown as typeof HTMLElement.prototype.scrollTo;
});
afterEach(cleanup);

/** Fake the scroll metrics of the log and fire a scroll event. */
function scrollLog(log: HTMLElement, { top, height = 1000, client = 200 }: { top: number; height?: number; client?: number }) {
  Object.defineProperty(log, 'scrollHeight', { configurable: true, value: height });
  Object.defineProperty(log, 'clientHeight', { configurable: true, value: client });
  log.scrollTop = top;
  fireEvent.scroll(log);
}

const items = <li>Message</li>;

describe('MessageList', () => {
  it('is a labelled live log in a root with the identity class, and follows the tail on mount', () => {
    const { container } = render(<MessageList scrollKey={1} streaming>{items}</MessageList>);
    const log = screen.getByRole('log', { name: 'Chat history' });
    expect(log.getAttribute('aria-live')).toBe('polite');
    expect(container.firstElementChild!.classList[0]).toBe('abmex-MessageList');
    expect(scrollTo).toHaveBeenCalledWith({ top: log.scrollHeight, behavior: 'instant' });
  });

  it('scrolling away freezes it and offers Resume; Resume reports, scrolls smoothly and hides', () => {
    const onScrollStateChange = vi.fn();
    const { rerender } = render(<MessageList scrollKey={1} onScrollStateChange={onScrollStateChange}>{items}</MessageList>);
    const log = screen.getByRole('log');
    scrollLog(log, { top: 0 });
    expect(onScrollStateChange).toHaveBeenLastCalledWith({ atBottom: false, frozen: true });
    // A new message while frozen does not scroll.
    scrollTo.mockClear();
    rerender(<MessageList scrollKey={2} onScrollStateChange={onScrollStateChange}>{items}</MessageList>);
    expect(scrollTo).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '↓ Resume' }));
    expect(onScrollStateChange).toHaveBeenLastCalledWith({ atBottom: true, frozen: false });
    expect(scrollTo).toHaveBeenLastCalledWith({ top: log.scrollHeight, behavior: 'smooth' });
    expect(screen.queryByRole('button', { name: '↓ Resume' })).toBeNull();
  });

  it('a message from the user unfreezes the list; showResumeButton={false} hides the pill', () => {
    const { rerender } = render(<MessageList scrollKey={1}>{items}</MessageList>);
    scrollLog(screen.getByRole('log'), { top: 0 });
    expect(screen.getByRole('button', { name: '↓ Resume' })).toBeTruthy();
    rerender(<MessageList scrollKey={2} lastFromUser>{items}</MessageList>);
    expect(screen.queryByRole('button', { name: '↓ Resume' })).toBeNull();
    rerender(<MessageList scrollKey={2} showResumeButton={false}>{items}</MessageList>);
    scrollLog(screen.getByRole('log'), { top: 0, height: 2000 });
    act(() => {});
    expect(screen.queryByRole('button', { name: '↓ Resume' })).toBeNull();
  });

  it('passes className, DOM attributes, label and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    render(<MessageList label="Thread" className="mine" id="ml" ref={(el) => { node = el; }}>{items}</MessageList>);
    expect(node!.id).toBe('ml');
    expect(node!.classList).toContain('mine');
    expect(node!.getAttribute('data-slot')).toBe('message-list');
    expect(screen.getByRole('log', { name: 'Thread' })).toBeTruthy();
  });
});
