// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { LabelContext } from 'react-aria-components/Label';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Label } from './index';
import manifest from './Label.manifest.json';

afterEach(cleanup);

describe('Label (atom on RAC Label)', () => {
  it('renders with no provider: <label>, data-slot, abmex-Label, token classes; unstyled keeps identity only', () => {
    const { container } = render(<><Label>Name</Label><Label unstyled>Other</Label></>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByText('Name').tagName).toBe('LABEL');
    expect(screen.getByText('Name').classList).toContain('text-fg');
    expect(screen.getByText('Other').getAttribute('class')).toBe('abmex-Label');
  });

  it('consumes RAC LabelContext (CCC-7) and forwards ref', () => {
    const ref = createRef<HTMLLabelElement>();
    render(<LabelContext.Provider value={{ htmlFor: 'field-1', id: 'label-1' }}><Label ref={ref}>Name</Label></LabelContext.Provider>);
    expect(ref.current?.getAttribute('for')).toBe('field-1');
    expect(ref.current?.id).toBe('label-1');
  });
});
