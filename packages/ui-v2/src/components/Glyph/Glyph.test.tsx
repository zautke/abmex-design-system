// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Icon } from '../Icon';
import * as glyphs from './index';
import manifest from './Glyph.manifest.json';

afterEach(cleanup);

const READY_MADE = ['XGlyph', 'PlusGlyph', 'SearchGlyph', 'PencilGlyph', 'TrashGlyph', 'MoreVerticalGlyph', 'MessageSquareGlyph', 'EyeGlyph', 'EyeOffGlyph', 'ExternalLinkGlyph', 'ArrowUpGlyph', 'SquareGlyph', 'WrapGlyph', 'ColumnsGlyph', 'CopyGlyph', 'CheckGlyph', 'ExpandGlyph', 'CollapseGlyph', 'HashGlyph'] as const;

describe('Glyph (presentational atom)', () => {
  it('draws any shapes on the 24x24 stroke grid: decorative, currentColor, sized by className', () => {
    const { container } = render(<glyphs.Glyph className="size-5"><path d="M0 0" /></glyphs.Glyph>);
    expectAnatomy(container, manifest, { all: true });
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.classList).toContain('abmex-Glyph');
    expect(svg.classList).toContain('size-5');
    expect(svg.classList).not.toContain('size-4');
    expect(svg.querySelector('path')).not.toBeNull();
  });

  it('exports each ready-made glyph, each drawing shapes and accepting SVG overrides', () => {
    for (const name of READY_MADE) {
      const Item = glyphs[name];
      const { container } = render(<Item strokeWidth={3} fill="currentColor" />);
      const svg = container.querySelector('svg')!;
      expect(svg.getAttribute('aria-hidden'), name).toBe('true');
      expect(svg.getAttribute('stroke-width'), name).toBe('3');
      expect(svg.getAttribute('fill'), name).toBe('currentColor');
      expect(svg.querySelector('path, circle, rect'), name).not.toBeNull();
      cleanup();
    }
  });

  it('unstyled drops the default size; it works as an Icon child', () => {
    const { container } = render(<Icon><glyphs.XGlyph unstyled /></Icon>);
    const svg = container.querySelector('svg')!;
    expect(svg.classList).toContain('abmex-Glyph');
    expect(svg.classList).not.toContain('size-4');
    expect(container.querySelector('[data-slot="icon"]')!.getAttribute('aria-hidden')).toBe('true');
  });
});
