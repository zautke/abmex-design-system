// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ColorThumb } from '../ColorThumb';
import { ColorWheel } from './index';
import manifest from './ColorWheel.manifest.json';

afterEach(cleanup);

describe('ColorWheel (atom with a part on RAC ColorWheel)', () => {
  it('renders its Track; arrow keys turn the hue', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <ColorWheel outerRadius={80} innerRadius={56} defaultValue="hsl(30, 100%, 50%)" onChange={onChange}>
        <ColorWheel.Track />
        <ColorThumb />
      </ColorWheel>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(onChange.mock.calls.at(-1)?.[0].getChannelValue('hue')).toBe(31);
  });
});
