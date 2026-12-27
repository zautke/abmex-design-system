// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Icon } from './index';
import manifest from './Icon.manifest.json';

afterEach(cleanup);

describe('Icon (structural atom)', () => {
  it('decorative without label, role img with it; sized by the recipe', () => {
    const { container } = render(<><Icon><svg /></Icon><Icon label="Warning" size="lg"><svg /></Icon></>);
    expectAnatomy(container, manifest, { all: true });
    expect(container.querySelector('[aria-hidden="true"]')!.getAttribute('data-slot')).toBe('icon');
    expect(screen.getByRole('img', { name: 'Warning' }).classList).toContain('size-6');
  });
});
