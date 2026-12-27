// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ColorThumb } from '../ColorThumb';
import { ColorSlider } from './index';
import manifest from './ColorSlider.manifest.json';

afterEach(cleanup);

describe('ColorSlider (compound on RAC ColorSlider)', () => {
  it('renders every part; arrow keys step the channel; Output shows RAC\'s value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <ColorSlider channel="hue" defaultValue="hsl(100, 100%, 50%)" onChange={onChange}>
        <ColorSlider.Label>Hue</ColorSlider.Label>
        <ColorSlider.Output />
        <ColorSlider.Track><ColorThumb /></ColorSlider.Track>
      </ColorSlider>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(onChange.mock.calls.at(-1)?.[0].getChannelValue('hue')).toBe(101);
    expect(screen.getByRole('slider', { name: 'Hue' })).toBeTruthy();
  });
});
