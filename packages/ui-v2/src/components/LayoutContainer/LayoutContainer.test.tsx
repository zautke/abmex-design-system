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
});
