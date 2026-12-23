// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { OrphanPartError } from '../../contract/contract';
import { CardStack, type CardStackProps } from './index';

// jsdom has no Web Animations API. A step that finishes at once is enough here:
// these tests cover state, roles and keyboard, and motion.test.ts covers the clips.
beforeAll(() => {
  Element.prototype.animate = (() => ({ finished: Promise.resolve(), cancel() {} })) as unknown as Element['animate'];
});
afterEach(cleanup);

const Fixture = (props: CardStackProps) => (
  <CardStack {...props}>
    <p>One</p>
    <p>Two</p>
    <p>Three</p>
  </CardStack>
);

const face = (container: HTMLElement) => container.querySelector('[data-position="face"]')?.textContent;
const button = (name: string) => screen.getByRole('button', { name });

describe('CardStack (lab compound)', () => {
  it('renders with no provider: a carousel region, one slide per child, only the face card reachable', () => {
    const { container } = render(<Fixture />);
    expect(container.querySelector('[data-slot="card-stack"]')?.getAttribute('aria-roledescription')).toBe('carousel');
    const items = [...container.querySelectorAll<HTMLElement>('[data-slot="card-stack-item"]')];
    expect(items.map((el) => el.getAttribute('aria-label'))).toEqual(['1 of 3', '2 of 3', '3 of 3']);
    expect(items.map((el) => el.hasAttribute('inert'))).toEqual([false, true, true]);
    expect(container.querySelectorAll('[data-slot="page-dots-dot"]')).toHaveLength(3);
    expect(face(container)).toBe('One');
  });

  it('uncontrolled: next, previous and a dot move the face card, wrapping at both ends', async () => {
    const user = userEvent.setup();
    const { container } = render(<Fixture defaultIndex={2} />);
    expect(face(container)).toBe('Three');
    await user.click(button('Next card'));
    await waitFor(() => expect(face(container)).toBe('One'));
    await user.click(button('Previous card'));
    await waitFor(() => expect(face(container)).toBe('Three'));
    await user.click(screen.getByRole('radio', { name: 'Go to card 2' })); // dots are a single-selection group
    await waitFor(() => expect(face(container)).toBe('Two'));
  });

  it('keyboard: Enter and Space press the focused control; the play toggle swaps its name', async () => {
    const user = userEvent.setup();
    const { container } = render(<Fixture />);
    button('Next card').focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(face(container)).toBe('Two'));
    button('Start rotation').focus();
    await user.keyboard(' ');
    expect(button('Stop rotation')).toBeTruthy();
    expect(container.querySelector('[data-slot="card-stack"]')?.hasAttribute('data-playing')).toBe(true);
    expect(container.querySelector('[data-slot="card-stack-stage"]')?.getAttribute('aria-live')).toBe('off');
  });

  it('controlled: reports the index asked for and moves only when the prop does', async () => {
    const user = userEvent.setup();
    const asked = vi.fn();
    const { container, rerender } = render(<Fixture index={0} onIndexChange={asked} />);
    await user.click(button('Next card'));
    expect(asked).toHaveBeenLastCalledWith(1);
    expect(face(container)).toBe('One');
    rerender(<Fixture index={1} onIndexChange={asked} />);
    await waitFor(() => expect(face(container)).toBe('Two'));
  });

  it('controlled by a parent: three presses in a row advance three cards', async () => {
    const user = userEvent.setup();
    function Parent() {
      const [index, setIndex] = useState(0);
      return <CardStack index={index} onIndexChange={setIndex}><p>One</p><p>Two</p><p>Three</p><p>Four</p></CardStack>;
    }
    const { container } = render(<Parent />);
    await user.tripleClick(button('Next card'));
    await waitFor(() => expect(face(container)).toBe('Four'));
  });

  it('unstyled drops the default classes and keeps the identity classes', () => {
    const { container } = render(<Fixture unstyled className="mine" />);
    const root = container.querySelector('[data-slot="card-stack"]')!;
    expect(root.className).toBe('abmex-CardStack mine');
    expect(container.querySelector('[data-slot="card-stack-item"]')!.className).toBe('abmex-CardStack-Item');
  });

  it('the stage ref reaches the consumer', () => {
    const stage = { current: null as HTMLDivElement | null };
    render(<CardStack.Root><CardStack.Stage ref={stage}><p>One</p><p>Two</p></CardStack.Stage></CardStack.Root>);
    expect(stage.current?.getAttribute('data-slot')).toBe('card-stack-stage');
  });

  it('autoplay stays held while focus is inside, also after the pointer leaves', async () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<Fixture defaultPlaying autoplayDelay={100} />);
      const root = container.querySelector<HTMLElement>('[data-slot="card-stack"]')!;
      act(() => { button('Next card').focus(); });
      fireEvent.pointerEnter(root);
      fireEvent.pointerLeave(root);
      await act(() => vi.advanceTimersByTimeAsync(500));
      expect(face(container)).toBe('One');
      act(() => { (document.activeElement as HTMLElement).blur(); });
      await act(() => vi.advanceTimersByTimeAsync(500));
      expect(face(container)).not.toBe('One');
    } finally {
      vi.useRealTimers();
    }
  });

  it('a part outside its root throws OrphanPartError', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const [part, element] of Object.entries({ Stage: <CardStack.Stage />, Controls: <CardStack.Controls /> })) {
      let caught: unknown;
      try { render(element); } catch (error) { caught = error; }
      expect(caught).toBeInstanceOf(OrphanPartError);
      expect(caught).toMatchObject({ component: 'CardStack', part });
      cleanup();
    }
    quiet.mockRestore();
  });

  it('server render hydrates with no mismatch', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML = renderToString(<Fixture defaultIndex={1} />);
    expect(host.querySelector('[data-position="face"]')?.textContent).toBe('Two');
    const root = await act(() => hydrateRoot(host, <Fixture defaultIndex={1} />, { onRecoverableError: (error) => { throw error; } }));
    expect(errors).not.toHaveBeenCalled();
    expect(host.querySelector('[data-position="face"]')?.textContent).toBe('Two');
    act(() => root.unmount());
    host.remove();
    errors.mockRestore();
  });
});
