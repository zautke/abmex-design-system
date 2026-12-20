// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { HeadingContext } from 'react-aria-components/Heading';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Heading } from './index';
import manifest from './Heading.manifest.json';

afterEach(cleanup);

describe('Heading (atom on RAC Heading)', () => {
  it('renders an <h3> by default with no provider; level and size are independent', () => {
    const { container } = render(<><Heading>Default</Heading><Heading level={1} size="sm">Small h1</Heading></>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('heading', { name: 'Default', level: 3 }).classList).toContain('text-base');
    expect(screen.getByRole('heading', { name: 'Small h1', level: 1 }).classList).toContain('text-sm');
  });

  it('consumes RAC HeadingContext slots (CCC-7)', () => {
    render(<HeadingContext.Provider value={{ slots: { title: { id: 'title-1', level: 2 } } }}><Heading slot="title">T</Heading></HeadingContext.Provider>);
    const heading = screen.getByRole('heading', { name: 'T', level: 2 });
    expect(heading.id).toBe('title-1');
  });
});
