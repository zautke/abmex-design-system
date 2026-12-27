// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Meter } from './index';
import manifest from './Meter.manifest.json';

afterEach(cleanup);

describe('Meter (compound on RAC Meter)', () => {
  it('role meter labelled by its Label part; the internal fill takes RAC\'s percentage; children render function sees valueText', () => {
    const { container } = render(
      <Meter value={30} slotProps={{ fill: { className: 'mine' } }}>
        {({ valueText }) => (<><Meter.Label>Storage</Meter.Label><span>{valueText}</span></>)}
      </Meter>,
    );
    expectAnatomy(container, manifest, { all: true });
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter.getAttribute('aria-valuenow')).toBe('30');
    expect(screen.getByText('30%')).toBeTruthy();
    const fill = container.querySelector<HTMLElement>('[data-slot="meter-fill"]')!;
    expect(fill.style.inlineSize).toBe('30%');
    expect(fill.classList).toContain('mine');
    // The fill and track are spans: without a block display neither height nor inline size applies.
    expect(fill.classList).toContain('block');
    expect(fill.parentElement!.classList).toContain('block');
  });
});
