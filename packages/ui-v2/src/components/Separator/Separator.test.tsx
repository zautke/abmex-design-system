// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Separator } from './index';
import manifest from './Separator.manifest.json';

afterEach(cleanup);

describe('Separator (atom on RAC Separator)', () => {
  it('renders role separator with no provider; orientation is RAC\'s and mirrored for styling', () => {
    const { container } = render(<><Separator /><Separator orientation="vertical" /></>);
    expectAnatomy(container, manifest, { all: true });
    const [horizontal, vertical] = screen.getAllByRole('separator', { hidden: true });
    expect(horizontal!.getAttribute('data-orientation')).toBe('horizontal');
    expect(vertical!.getAttribute('aria-orientation')).toBe('vertical');
    expect(vertical!.getAttribute('data-orientation')).toBe('vertical');
  });
});
