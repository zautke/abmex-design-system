// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import type { Ref } from 'react';
import { Slider } from '@abmex/ui';

afterEach(cleanup);

const Box = ({ ref, ...props }: Record<string, unknown> & { ref?: Ref<HTMLDivElement> }) => <div ref={ref} data-box="" {...props} />;

function press(el: HTMLElement, key: string) {
  act(() => { fireEvent.keyDown(el, { key }); fireEvent.keyUp(el, { key }); });
}

describe('Slider', () => {
  it('renders one range input per value with its parts', () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={50} />);
    const thumb = screen.getByRole<HTMLInputElement>('slider', { name: 'Volume' });
    expect(thumb.value).toBe('50');
    for (const part of ['slider', 'slider-track', 'slider-fill', 'slider-thumb']) {
      expect(container.querySelector(`[data-slot="${part}"]`)).not.toBeNull();
    }
  });

  it('is uncontrolled and steps with arrow keys, Home and End', () => {
    const change = vi.fn();
    const commit = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={50} step={5} onValueChange={change} onValueCommit={commit} />);
    const thumb = screen.getByRole<HTMLInputElement>('slider');
    act(() => thumb.focus());
    press(thumb, 'ArrowRight');
    expect(change).toHaveBeenLastCalledWith(55);
    expect(commit).toHaveBeenCalled();
    press(thumb, 'End');
    expect(thumb.value).toBe('100');
    press(thumb, 'Home');
    expect(thumb.value).toBe('0');
  });

  it('is controlled with value', () => {
    function Controlled() {
      const [value, setValue] = useState(10);
      return <><Slider aria-label="Volume" value={value} onValueChange={setValue} /><span data-testid="v">{value}</span></>;
    }
    render(<Controlled />);
    const thumb = screen.getByRole<HTMLInputElement>('slider');
    act(() => thumb.focus());
    press(thumb, 'ArrowRight');
    expect(screen.getByTestId('v').textContent).toBe('11');
    expect(thumb.value).toBe('11');
  });

  it('keeps a controlled value the owner does not change', () => {
    render(<Slider aria-label="Volume" value={10} />);
    const thumb = screen.getByRole<HTMLInputElement>('slider');
    act(() => thumb.focus());
    press(thumb, 'ArrowRight');
    expect(thumb.value).toBe('10');
  });

  it('renders two thumbs for a range and an output part', () => {
    render(
      <Slider defaultValue={[20, 80]} min={0} max={100}>
        <Slider.Label>Price</Slider.Label>
        <Slider.Output>{(values: number[]) => `${values[0]} to ${values[1]}`}</Slider.Output>
      </Slider>,
    );
    const thumbs = screen.getAllByRole<HTMLInputElement>('slider');
    expect(thumbs.map(t => t.value)).toEqual(['20', '80']);
    expect(screen.getByText('20 to 80').getAttribute('data-slot')).toBe('slider-output');
    expect(screen.getByText('Price').getAttribute('data-slot')).toBe('slider-label');
  });

  it('is named by its label', () => {
    render(<Slider defaultValue={3}><Slider.Label>Speed</Slider.Label></Slider>);
    expect(screen.getByRole('slider', { name: /Speed/ })).toBeTruthy();
  });

  it('forwards the root ref to the first thumb input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Slider ref={ref} aria-label="Range" defaultValue={[1, 2]} />);
    expect(ref.current).toBe(screen.getAllByRole('slider')[0]);
  });

  it('disables every thumb and mirrors it', () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={5} disabled />);
    expect(screen.getByRole<HTMLInputElement>('slider').disabled).toBe(true);
    expect(container.querySelector('[data-slot="slider"]')!.hasAttribute('data-disabled')).toBe(true);
  });

  it('submits its value with a form through name', () => {
    const { container } = render(<form><Slider aria-label="Volume" name="volume" defaultValue={30} /></form>);
    expect(new FormData(container.querySelector('form')!).get('volume')).toBe('30');
  });

  it('honours as, unstyled, size and slotProps', () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={5} as={Box} unstyled size="lg" slotProps={{ root: { title: 'x' } }} />);
    const root = container.querySelector('[data-slot="slider"]')!;
    expect(root.hasAttribute('data-box')).toBe(true);
    expect(root.getAttribute('title')).toBe('x');
    expect(root.className).toBe('');
    expect(container.querySelector('[data-slot="slider-thumb"]')!.className).toBe('');
  });

  it('throws a named error for an output outside its root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Slider.Output />)).toThrow(/Slider\.Output.*ABMEX_ORPHAN_PART/);
    vi.restoreAllMocks();
  });
});
