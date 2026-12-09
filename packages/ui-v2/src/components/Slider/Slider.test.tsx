// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Slider } from './index';
import manifest from './Slider.manifest.json';

afterEach(cleanup);

describe('Slider (compound on RAC Slider)', () => {
  it('renders every part with no provider; arrow keys step the thumb; Output shows RAC\'s formatted value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <Slider defaultValue={40} onChange={onChange}>
        <Slider.Label>Volume</Slider.Label>
        <Slider.Output />
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(41);
    expect(container.querySelector('[data-slot="slider-output"]')!.textContent).toBe('41');
    expect(screen.getByRole('slider', { name: 'Volume' })).toBeTruthy();
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Slider.Thumb />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
