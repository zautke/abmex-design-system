// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ColorArea } from '../ColorArea';
import { ColorThumb } from './index';
import manifest from './ColorThumb.manifest.json';
import areaManifest from '../ColorArea/ColorArea.manifest.json';

afterEach(cleanup);

describe('ColorThumb and ColorArea (atoms on RAC)', () => {
  it('the ABMEX ColorThumb inside the ABMEX ColorArea gets RAC position and color; arrow keys change the color', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<ColorArea aria-label="Color" defaultValue="hsb(200, 50%, 50%)" onChange={onChange}><ColorThumb /></ColorArea>);
    expectAnatomy(container, manifest);
    expectAnatomy(container, areaManifest);
    const thumb = container.querySelector<HTMLElement>('[data-slot="color-thumb"]')!;
    expect(thumb.style.backgroundColor).not.toBe('');
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalled();
  });
});
