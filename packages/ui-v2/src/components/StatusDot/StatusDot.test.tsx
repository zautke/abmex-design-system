// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { StatusDot } from './index';
import manifest from './StatusDot.manifest.json';

afterEach(cleanup);

describe('StatusDot (presentational atom)', () => {
  it('tone from tokens; named with label, decorative without', () => {
    const { container } = render(<><StatusDot tone="success" label="Connected" pulse /><StatusDot /></>);
    expectAnatomy(container, manifest, { all: true });
    const dot = screen.getByRole('img', { name: 'Connected' });
    expect(dot.classList).toContain('bg-success');
    expect(dot.classList).toContain('motion-safe:animate-pulse-subtle');
    expect(container.querySelector('[aria-hidden="true"]')!.classList).toContain('bg-fg-muted');
  });
});
