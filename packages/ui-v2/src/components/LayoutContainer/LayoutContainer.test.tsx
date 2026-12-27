// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { createRef } from 'react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { LayoutContainer } from './index';
import manifest from './LayoutContainer.manifest.json';

afterEach(cleanup);

describe('LayoutContainer (structural atom)', () => {
  it('as chooses the element (OD-1); layout props map to spacing-scale utilities; ref reaches the element', () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<LayoutContainer as="nav" direction="row" gap="sm" align="center" ref={ref}>x</LayoutContainer>);
    expectAnatomy(container, manifest, { all: true });
    expect(ref.current?.tagName).toBe('NAV');
    expect(ref.current?.className).toBe('abmex-LayoutContainer min-w-0 flex flex-row gap-2 items-center');
  });

  it('split: the threshold and the gap reach the columns; other displays get no style', () => {
    const { container, rerender } = render(<LayoutContainer display="split" gap="sm" style={{ height: '10rem' }}><p>a</p><p>b</p></LayoutContainer>);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue('--split-at')).toBe('45rem');
    expect(root.style.getPropertyValue('--split-gap')).toBe('calc(var(--spacing) * 2)');
    expect(root.style.height).toBe('10rem');
    expect(root.classList).toContain('auto-rows-fr');
    expect(root.hasAttribute('splitat')).toBe(false);
    rerender(<LayoutContainer display="split" splitAt="30rem" />);
    expect(root.style.getPropertyValue('--split-at')).toBe('30rem');
    rerender(<LayoutContainer display="grid" splitAt="30rem" />);
    expect(root.getAttribute('style') ?? '').toBe('');
  });
});
