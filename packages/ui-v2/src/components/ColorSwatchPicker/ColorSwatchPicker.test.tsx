// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ColorSwatch } from '../ColorSwatch';
import { ColorSwatchPicker } from './index';
import manifest from './ColorSwatchPicker.manifest.json';

afterEach(cleanup);

describe('ColorSwatchPicker (atom with a part on RAC ColorSwatchPicker)', () => {
  it('arrow keys move between items, Enter selects; each ABMEX ColorSwatch takes its item\'s color from RAC context', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <ColorSwatchPicker aria-label="Swatches" onChange={onChange}>
        <ColorSwatchPicker.Item color="#ff0000"><ColorSwatch /></ColorSwatchPicker.Item>
        <ColorSwatchPicker.Item color="#00ff00"><ColorSwatch /></ColorSwatchPicker.Item>
      </ColorSwatchPicker>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.tab();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onChange.mock.calls.at(-1)?.[0].toString('hex')).toBe('#00FF00');
  });
});
