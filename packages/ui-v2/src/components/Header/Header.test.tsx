// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Header } from './index';
import manifest from './Header.manifest.json';

afterEach(cleanup);

describe('Header (atom on RAC Header)', () => {
  it('renders a <header> with no provider, identity and tokens; unstyled keeps identity only', () => {
    const { container } = render(<><Header>Recent</Header><Header unstyled>Bare</Header></>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByText('Recent').tagName).toBe('HEADER');
    expect(screen.getByText('Recent').classList).toContain('text-fg-muted');
    expect(screen.getByText('Bare').getAttribute('class')).toBe('abmex-Header');
  });
});
