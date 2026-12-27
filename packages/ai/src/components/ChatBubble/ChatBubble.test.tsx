// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ChatBubble } from './index';

afterEach(cleanup);

function inList(node: React.ReactNode) {
  return render(<ul>{node}</ul>);
}

describe('ChatBubble', () => {
  it('mirrors the layout by role', () => {
    inList(<><ChatBubble role="user">Hi</ChatBubble><ChatBubble role="assistant">Hello</ChatBubble></>);
    const [user, assistant] = screen.getAllByRole('listitem');
    expect(user!.classList).toContain('items-end');
    expect(user!.classList[0]).toBe('abmex-ChatBubble');
    expect(user!.getAttribute('data-role')).toBe('user');
    expect(assistant!.classList).toContain('items-start');
    expect(assistant!.textContent).toBe('Hello');
  });

  it('streaming adds the caret; an empty settled message shows an ellipsis, an empty streaming one nothing', () => {
    const { container, rerender } = inList(<ChatBubble role="assistant" streaming>Partial</ChatBubble>);
    expect(container.querySelector('.abmex-StreamingCursor')).not.toBeNull();
    rerender(<ul><ChatBubble role="assistant" /></ul>);
    expect(screen.getByRole('listitem').textContent).toBe('…');
    rerender(<ul><ChatBubble role="assistant" streaming /></ul>);
    expect(screen.getByRole('listitem').textContent).toBe('▋');
  });

  it('error is announced and dims the bubble; footer renders below it', () => {
    inList(<ChatBubble role="assistant" error="Reply stopped early." footer={<span>42 tok/s</span>}>Text</ChatBubble>);
    expect(screen.getByRole('alert').textContent).toBe('Reply stopped early.');
    expect(screen.getByText('Text').parentElement!.classList).toContain('opacity-70');
    expect(screen.getByText('42 tok/s')).toBeTruthy();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLLIElement | null = null;
    inList(<ChatBubble role="user" className="mine" id="b1" ref={(el) => { node = el; }}>x</ChatBubble>);
    expect(node).toBe(screen.getByRole('listitem'));
    expect(node!.id).toBe('b1');
    expect(node!.classList).toContain('mine');
  });

  it('announceError={false} shows the error without announcing it; authorLabel is text, not shown', () => {
    const { container, rerender } = inList(<ChatBubble role="user" error="Not sent." announceError={false} authorLabel="You">Hi</ChatBubble>);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('listitem').textContent).toBe('You: HiNot sent.');
    expect(screen.getByText('You:').classList).toContain('sr-only');
    rerender(<ul><ChatBubble role="user">Hi</ChatBubble></ul>);
    expect(container.querySelector('.sr-only')).toBeNull();
  });
});
