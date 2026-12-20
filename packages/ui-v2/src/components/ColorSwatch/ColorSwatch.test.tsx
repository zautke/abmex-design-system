// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ColorSwatch } from './index';
import manifest from './ColorSwatch.manifest.json';

afterEach(cleanup);

describe('ColorSwatch (atom on RAC ColorSwatch)', () => {
  it('role img named by RAC from the color', () => {
    const { container } = render(<ColorSwatch color="#ff0000" />);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/red/i);
  });
});
