// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Keyboard } from './index';
import manifest from './Keyboard.manifest.json';

afterEach(cleanup);

describe('Keyboard (atom on RAC Keyboard)', () => {
  it('renders a <kbd> with no provider and its identity', () => {
    const { container } = render(<Keyboard>⌘K</Keyboard>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByText('⌘K').tagName).toBe('KBD');
  });
});
