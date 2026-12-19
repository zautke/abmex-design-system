// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ProgressBar } from './index';
import manifest from './ProgressBar.manifest.json';

afterEach(cleanup);

describe('ProgressBar (compound on RAC ProgressBar)', () => {
  it('role progressbar labelled by its Label part; fill follows RAC percentage; indeterminate drops aria-valuenow', () => {
    const { container } = render(<><ProgressBar value={60}><ProgressBar.Label>Upload</ProgressBar.Label></ProgressBar><ProgressBar isIndeterminate aria-label="Loading" /></>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('progressbar', { name: 'Upload' }).getAttribute('aria-valuenow')).toBe('60');
    expect(container.querySelector<HTMLElement>('[data-slot="progress-bar-fill"]')!.style.inlineSize).toBe('60%');
    const loading = screen.getByRole('progressbar', { name: 'Loading' });
    expect(loading.hasAttribute('aria-valuenow')).toBe(false);
    expect(loading.hasAttribute('data-indeterminate')).toBe(true);
    // No inline size on an indeterminate fill: it would beat the recipe's width and leave the indicator zero-wide.
    expect(loading.querySelector<HTMLElement>('[data-slot="progress-bar-fill"]')!.style.inlineSize).toBe('');
  });
});
