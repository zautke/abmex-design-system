// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ColorArea } from './index';
import manifest from './ColorArea.manifest.json';

afterEach(cleanup);

describe('ColorArea (atom on RAC ColorArea)', () => {
  it('renders with no provider; RAC draws the gradient as its default style; unstyled keeps identity', () => {
    const { container } = render(<ColorArea aria-label="Color" defaultValue="#7f0000" unstyled />);
    expectAnatomy(container, manifest, { all: true });
    const area = container.querySelector<HTMLElement>('[data-slot="color-area"]')!;
    expect(area.getAttribute('class')).toBe('abmex-ColorArea');
    expect(area.style.background).not.toBe('');
  });
});
