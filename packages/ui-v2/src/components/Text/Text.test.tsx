// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { TextContext } from 'react-aria-components/Text';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Text } from './index';
import manifest from './Text.manifest.json';

afterEach(cleanup);

describe('Text (structural atom on RAC Text)', () => {
  it('renders a <span> with no provider; tone and size come from the recipe', () => {
    const { container } = render(<Text tone="muted" size="sm">Hint</Text>);
    expectAnatomy(container, manifest, { all: true });
    const el = screen.getByText('Hint');
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toBe('abmex-Text text-fg-muted text-sm');
  });

  it('as chooses the element (OD-1) and wins over elementType', () => {
    render(<><Text as="p">Para</Text><Text as="strong" elementType="em">Both</Text></>);
    expect(screen.getByText('Para').tagName).toBe('P');
    expect(screen.getByText('Both').tagName).toBe('STRONG');
  });

  it('consumes RAC TextContext slots (CCC-7)', () => {
    render(<TextContext.Provider value={{ slots: { description: { id: 'desc-1' } } }}><Text slot="description">Help</Text></TextContext.Provider>);
    expect(screen.getByText('Help').id).toBe('desc-1');
  });
});
